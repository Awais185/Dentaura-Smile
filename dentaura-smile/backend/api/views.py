from django.db import transaction
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Category, Product, CartItem, Order
from .serializers import (CategorySerializer, ProductSerializer,
                          CartItemSerializer, OrderSerializer)
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

from .models import Ingredient
from .serializers import IngredientSerializer

@api_view(["GET"])
def ingredient_list(request):
    qs = Ingredient.objects.filter(published=True)
    return Response(IngredientSerializer(
        qs, many=True, context={"request": request}
    ).data)


@api_view(["GET"])
def ingredient_detail(request, slug):
    try:
        ing = Ingredient.objects.get(slug=slug, published=True)
    except Ingredient.DoesNotExist:
        return Response({"error": "Not found"}, status=404)
    return Response(IngredientSerializer(
        ing, context={"request": request}
    ).data)

def _sk(request):
    """Read session key from header (React sends it). Fall back to Django session."""
    key = request.headers.get("X-Session-Key")
    if key:
        return key
    if not request.session.session_key:
        request.session.create()
    return request.session.session_key


@api_view(["GET"])
def product_list(request):
    qs = Product.objects.select_related("category").all()
    return Response(ProductSerializer(
        qs, many=True, context={"request": request}
    ).data)


@api_view(["GET"])
def category_list(request):
    return Response(CategorySerializer(Category.objects.all(), many=True).data)


@api_view(["GET"])
def cart_view(request):
    sk = _sk(request)
    items = CartItem.objects.filter(session_key=sk).select_related("product")
    total = sum(float(i.product.price) * i.quantity for i in items)
    return Response({
        "items": CartItemSerializer(
            items, many=True, context={"request": request}
        ).data,
        "total": total,
        "count": sum(i.quantity for i in items),
    })


@api_view(["POST"])
def cart_add(request):
    sk = _sk(request)
    pid = request.data.get("product_id")
    qty = int(request.data.get("quantity", 1))
    try:
        product = Product.objects.get(id=pid)
    except Product.DoesNotExist:
        return Response({"error": "Product not found"}, status=404)
    item, created = CartItem.objects.get_or_create(
        session_key=sk, product=product, defaults={"quantity": qty})
    if not created:
        item.quantity += qty
        item.save()
    return Response(CartItemSerializer(
        item, context={"request": request}
    ).data, status=201)


@csrf_exempt
@api_view(["POST"])
def cart_remove(request):
    sk = _sk(request)
    CartItem.objects.filter(session_key=sk, id=request.data.get("item_id")).delete()
    return Response({"ok": True})


@csrf_exempt
@api_view(["POST"])
def order_create(request):
    sk = _sk(request)
    items = list(CartItem.objects.filter(session_key=sk).select_related("product"))
    if not items:
        return Response({"error": "Cart is empty"}, status=400)
    snapshot = [{"product_id": i.product.id, "name": i.product.name,
                 "qty": i.quantity, "price": float(i.product.price)} for i in items]
    total = sum(float(i.product.price) * i.quantity for i in items)
    data = request.data.copy()
    data["items_snapshot"] = snapshot
    data["total"] = total
    ser = OrderSerializer(data=data)
    if ser.is_valid():
        with transaction.atomic():
            order = ser.save()
            CartItem.objects.filter(session_key=sk).delete()
        return Response(OrderSerializer(order).data, status=201)
    return Response(ser.errors, status=400)