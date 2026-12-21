from tempfile import TemporaryDirectory
from decimal import Decimal

from django.core.cache import cache
from django.db import connection
from django.core.files.uploadedfile import SimpleUploadedFile
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.test.utils import CaptureQueriesContext
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Category, Ingredient, Product


class ImageSerializationTests(APITestCase):
    def setUp(self):
        media_dir = TemporaryDirectory()
        self.addCleanup(media_dir.cleanup)
        media_settings = override_settings(MEDIA_ROOT=media_dir.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)

    def test_product_images_serialize_uploaded_and_legacy_urls(self):
        Product.objects.create(
            name="Uploaded product",
            slug="uploaded-product",
            image=SimpleUploadedFile("product.jpg", b"image data"),
        )
        Product.objects.create(
            name="Legacy product",
            slug="legacy-product",
            image="https://example.com/legacy-product.jpg",
        )
        Product.objects.create(name="Product without image", slug="no-image")

        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, 200)
        images_by_name = {
            product["name"]: product["image"] for product in response.data
        }
        self.assertEqual(
            images_by_name["Uploaded product"],
            "http://testserver/media/products/product.jpg",
        )
        self.assertEqual(
            images_by_name["Legacy product"],
            "https://example.com/legacy-product.jpg",
        )
        self.assertIsNone(images_by_name["Product without image"])
        uploaded_product = Product.objects.get(slug="uploaded-product")
        self.assertTrue(
            uploaded_product.image.storage.exists(uploaded_product.image.name)
        )

    def test_ingredient_image_serializes_uploaded_file(self):
        Ingredient.objects.create(
            number="01",
            name="Babool",
            slug="babool",
            content="Description",
            image=SimpleUploadedFile("babool.jpg", b"image data"),
        )

        response = self.client.get("/api/ingredients/")
        detail_response = self.client.get("/api/ingredients/babool/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data[0]["image"],
            "http://testserver/media/ingredients/babool.jpg",
        )
        self.assertEqual(detail_response.status_code, 200)
        self.assertEqual(
            detail_response.data["image"],
            "http://testserver/media/ingredients/babool.jpg",
        )


class CatalogCacheTests(APITestCase):
    def setUp(self):
        cache.clear()

    def tearDown(self):
        cache.clear()

    def test_product_list_cache_hit_skips_query_and_model_write_invalidates_it(self):
        product = Product.objects.create(name="Cached product", slug="cached-product")

        first_response = self.client.get("/api/products/")
        self.assertEqual(first_response.status_code, 200)
        self.assertEqual(first_response.data[0]["name"], "Cached product")

        with CaptureQueriesContext(connection) as queries:
            cached_response = self.client.get("/api/products/")
        self.assertEqual(cached_response.status_code, 200)
        self.assertEqual(cached_response.data, first_response.data)
        self.assertFalse(
            any("api_product" in query["sql"].lower() for query in queries)
        )

        product.name = "Updated product"
        product.save()

        refreshed_response = self.client.get("/api/products/")
        self.assertEqual(refreshed_response.status_code, 200)
        self.assertEqual(refreshed_response.data[0]["name"], "Updated product")


class ProductDiscountTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.product = Product.objects.create(
            name="Discounted product",
            slug="discounted-product",
            price=Decimal("2000.00"),
            discount_percentage=Decimal("10.00"),
        )

    def tearDown(self):
        cache.clear()

    def test_product_api_exposes_original_and_server_calculated_prices(self):
        Product.objects.create(
            name="Full-price product",
            slug="full-price-product",
            price=Decimal("900.00"),
        )
        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, 200)
        products = {product["slug"]: product for product in response.data}
        product = products["discounted-product"]
        self.assertEqual(product["original_price"], "2000.00")
        self.assertEqual(product["price"], "1800.00")
        self.assertEqual(product["discount_percentage"], "10.00")
        full_price_product = products["full-price-product"]
        self.assertEqual(full_price_product["original_price"], "900.00")
        self.assertEqual(full_price_product["price"], "900.00")
        self.assertEqual(full_price_product["discount_percentage"], "0.00")

    def test_cart_and_order_use_discounted_price_from_server(self):
        add_response = self.client.post(
            "/api/cart/add/",
            {"product_id": self.product.id, "quantity": 2},
            format="json",
            HTTP_X_SESSION_KEY="discount-test-cart",
        )
        self.assertEqual(add_response.status_code, 201)

        cart_response = self.client.get(
            "/api/cart/",
            HTTP_X_SESSION_KEY="discount-test-cart",
        )
        self.assertEqual(cart_response.data["total"], 3600.0)
        self.assertEqual(
            cart_response.data["items"][0]["subtotal"],
            Decimal("3600.00"),
        )

        order_response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Test Customer",
                "email": "customer@example.com",
                "phone": "03000000000",
                "address": "123 Test Street",
                "city": "Lahore",
                "total": "1.00",
            },
            format="json",
            HTTP_X_SESSION_KEY="discount-test-cart",
        )
        self.assertEqual(order_response.status_code, 201)
        self.assertEqual(order_response.data["total"], "3600.00")
        self.assertEqual(
            order_response.data["items_snapshot"][0],
            {
                "product_id": self.product.id,
                "name": "Discounted product",
                "qty": 2,
                "price": "1800.00",
                "original_price": "2000.00",
                "discount_percentage": "10.00",
            },
        )


class AdminListPerformanceTests(TestCase):
    def setUp(self):
        admin_user = get_user_model().objects.create_superuser(
            username="catalog-admin",
            email="catalog-admin@example.com",
            password="test-password",
        )
        self.client.force_login(admin_user)
        self.category = Category.objects.create(name="Category", slug="category")
        Product.objects.create(
            name="First product",
            slug="first-product",
            category=self.category,
        )
        self.url = reverse("admin:api_product_changelist")

    def _product_list_query_count(self):
        with CaptureQueriesContext(connection) as queries:
            response = self.client.get(self.url)
            self.assertEqual(response.status_code, 200)
        return len(queries)

    def test_product_list_query_count_does_not_grow_per_row(self):
        one_row_query_count = self._product_list_query_count()
        for index in range(8):
            Product.objects.create(
                name=f"Product {index}",
                slug=f"product-{index}",
                category=self.category,
            )

        many_rows_query_count = self._product_list_query_count()
        self.assertLessEqual(many_rows_query_count, one_row_query_count + 1)
