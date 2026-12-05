from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .cache_utils import invalidate_catalog_cache
from .models import Category, Ingredient, Product


@receiver((post_save, post_delete), sender=Category, dispatch_uid='api_category_catalog_cache')
@receiver((post_save, post_delete), sender=Product, dispatch_uid='api_product_catalog_cache')
@receiver((post_save, post_delete), sender=Ingredient, dispatch_uid='api_ingredient_catalog_cache')
def invalidate_catalog_after_write(sender, **kwargs):
    invalidate_catalog_cache()
