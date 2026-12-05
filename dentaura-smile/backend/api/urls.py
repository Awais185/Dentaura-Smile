from django.urls import path
from . import views

urlpatterns = [
    path("products/", views.product_list),
    path("categories/", views.category_list),
    path("cart/", views.cart_view),
    path("cart/add/", views.cart_add),
    path("cart/remove/", views.cart_remove),
    path("orders/", views.order_create),
    path("ingredients/", views.ingredient_list),
    path("ingredients/<slug:slug>/", views.ingredient_detail),
]