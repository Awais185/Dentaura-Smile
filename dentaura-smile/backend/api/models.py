from decimal import Decimal, ROUND_HALF_UP

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    tagline = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL,
                                 null=True, blank=True, related_name="products")
    ingredients = models.JSONField(default=list, blank=True)
    coming_soon = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def discounted_price(self):
        discount_multiplier = (
            Decimal("100") - self.discount_percentage
        ) / Decimal("100")
        return (self.price * discount_multiplier).quantize(
            Decimal("0.01"),
            rounding=ROUND_HALF_UP,
        )

    def __str__(self):
        return self.name


class CartItem(models.Model):
    session_key = models.CharField(max_length=64, db_index=True)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        unique_together = ("session_key", "product")


class Order(models.Model):
    STATUS = [("pending", "Pending"), ("confirmed", "Confirmed"), ("shipped", "Shipped")]
    full_name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=40)
    address = models.TextField()
    city = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=30, blank=True)
    items_snapshot = models.JSONField(default=list)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS, default="pending", db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return f"Order #{self.id} - {self.full_name}"


class Ingredient(models.Model):
    number = models.CharField(max_length=10, help_text="e.g. 01, 02")
    name = models.CharField(max_length=100)
    tagline = models.CharField(max_length=150, blank=True)
    short_description = models.CharField(max_length=255, blank=True)
    content = models.TextField(help_text="Rich HTML content")
    image = models.ImageField(upload_to='ingredients/', blank=True, null=True)
    slug = models.SlugField(unique=True)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "id"]
        indexes = [
            models.Index(fields=["published", "order", "id"], name="ingredient_pub_order_idx"),
        ]

    def __str__(self):
        return f"{self.number}. {self.name}"