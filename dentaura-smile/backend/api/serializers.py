from rest_framework import serializers
from .models import Category, Product, CartItem, Order
from .models import Ingredient


def _image_url(obj, request):
    if not obj.image:
        return None

    image_name = obj.image.name
    if image_name.startswith(("http://", "https://")):
        return image_name

    image_url = obj.image.url
    return request.build_absolute_uri(image_url) if request else image_url


class IngredientSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Ingredient
        fields = ["id", "number", "name", "slug", "tagline",
                  "short_description", "content", "image"]

    def get_image(self, obj):
        return _image_url(obj, self.context.get("request"))


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    image = serializers.SerializerMethodField()
    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True,
        source="discounted_price",
    )
    original_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True,
        source="price",
    )

    class Meta:
        model = Product
        fields = ["id", "name", "slug", "tagline", "description", "price",
                  "original_price", "discount_percentage", "image", "category",
                  "ingredients", "coming_soon"]

    def get_image(self, obj):
        return _image_url(obj, self.context.get("request"))


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    subtotal = serializers.SerializerMethodField()
    def get_subtotal(self, obj):
        return obj.product.discounted_price * obj.quantity
    class Meta:
        model = CartItem
        fields = ["id", "product", "quantity", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ["id", "full_name", "email", "phone", "address", "city",
                  "postal_code", "items_snapshot", "total", "status", "created_at"]
        read_only_fields = ["id", "status", "created_at"]
