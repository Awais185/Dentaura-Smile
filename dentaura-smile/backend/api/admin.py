from django.contrib import admin
from django.utils.html import format_html
from .models import Category, Product, CartItem, Order, Ingredient

class FastModelAdmin(admin.ModelAdmin):
    list_per_page = 50
    show_full_result_count = False


@admin.register(Category)
class CategoryAdmin(FastModelAdmin):
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name", "slug")


@admin.register(CartItem)
class CartItemAdmin(FastModelAdmin):
    list_display = ("id", "product", "quantity", "created_at")
    list_select_related = ("product",)
    autocomplete_fields = ("product",)
    search_fields = ("product__name",)

# ---------------- ORDERS ----------------
@admin.register(Order)
class OrderAdmin(FastModelAdmin):
    list_display = ("id", "full_name", "email", "total", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("full_name", "email", "phone")
    readonly_fields = ("items_snapshot", "total", "status", "created_at")
    
    # Clean, stacked layout to fix the CSS squishing issue
    fieldsets = (
        ("Customer", {
            "fields": ("full_name", "email", "phone")
        }),
        ("Delivery", {
            "fields": ("address", "city", "postal_code")
        }),
        ("Order Data", {
            "fields": ("items_snapshot", "total", "status", "created_at")
        }),
    )

# ---------------- PRODUCTS ----------------
@admin.register(Product)
class ProductAdmin(FastModelAdmin):
    prepopulated_fields = {"slug": ("name",)}
    list_display = (
        "name",
        "price",
        "discount_percentage",
        "coming_soon",
        "category",
    )
    list_filter = ("coming_soon", "category")
    list_select_related = ("category",)
    search_fields = ("name", "slug")
    readonly_fields = ("image_preview",) # ✅ Added for previewing uploads
    
    fieldsets = (
        ("Basic Info", {
            "fields": (
                "name",
                "slug",
                "tagline",
                "price",
                "discount_percentage",
                "category",
                "coming_soon",
            )
        }),
        ("Description & Media", {"fields": ("image", "image_preview", "description")}), # ✅ Added image_preview
        ("Ingredients", {"fields": ("ingredients",)}),
    )

    # ✅ Shows the uploaded image in the admin panel
    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height: 200px; border-radius: 8px; object-fit: cover;" />', obj.image.url)
        return "No image uploaded yet"
    image_preview.short_description = "Current Image Preview"

# ---------------- INGREDIENTS ----------------
@admin.register(Ingredient)
class IngredientAdmin(FastModelAdmin):
    prepopulated_fields = {"slug": ("name",)}
    list_display = ("number", "name", "tagline", "order", "published")
    list_editable = ("order", "published")
    search_fields = ("name", "tagline")
    readonly_fields = ("image_preview",) # ✅ Added for previewing uploads
    
    fieldsets = (
        ("Basic Info", {
            "fields": ("number", "name", "slug", "tagline", "short_description")
        }),
        ("Content & Image", {
            "fields": ("image", "image_preview", "content"), # ✅ Added image_preview
        }),
        ("Publishing", {
            "fields": ("order", "published")
        }),
    )

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height: 200px; border-radius: 8px; object-fit: cover;" />', obj.image.url)
        return "No image uploaded yet"
    image_preview.short_description = "Current Image Preview"

# ---- Admin branding ----
admin.site.site_header = "Dentaura Smile Admin"
admin.site.site_title = "Dentaura Admin"
admin.site.index_title = "Welcome to Dentaura's Content & Order Dashboard"