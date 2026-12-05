from django.core.cache import cache


CATALOG_CACHE_TTL_SECONDS = 300
CATALOG_CACHE_VERSION_KEY = 'api:catalog:version'
_CACHE_MISS = object()


def get_cached_catalog_payload(request, resource_key, loader):
    version = cache.get(CATALOG_CACHE_VERSION_KEY, 1)
    cache_key = (
        f'api:catalog:v{version}:{request.scheme}:{request.get_host()}:{resource_key}'
    )
    payload = cache.get(cache_key, _CACHE_MISS)
    if payload is _CACHE_MISS:
        payload = loader()
        cache.set(cache_key, payload, CATALOG_CACHE_TTL_SECONDS)
    return payload


def invalidate_catalog_cache():
    try:
        cache.incr(CATALOG_CACHE_VERSION_KEY)
    except ValueError:
        cache.set(CATALOG_CACHE_VERSION_KEY, 2, None)
