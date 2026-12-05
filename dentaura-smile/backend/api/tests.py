from tempfile import TemporaryDirectory

from django.test import override_settings
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APITestCase

from .models import Ingredient, Product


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
