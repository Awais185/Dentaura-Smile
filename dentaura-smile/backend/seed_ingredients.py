import os
import django

# Set up Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "dentaura_backend.settings")
django.setup()

from api.models import Ingredient

data = [
    dict(number="01", name="Babool", slug="babool", tagline="The Gum Fortifier",
         short_description="Traditional bark used for centuries to prevent tooth decay.",
         image="https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=800",
         content="<h2>The ancient secret of healthy gums</h2><p>Babool bark has been used in Ayurvedic dentistry for <strong>over 3,000 years</strong>. Rich in natural tannins that tighten gum tissue...</p><ul><li>Strengthens gum fibers</li><li>Fights bacteria naturally</li><li>Reduces inflammation</li></ul>", order=1),
    dict(number="02", name="Yellow Ochre", slug="yellow-ochre", tagline="The Natural Polisher",
         short_description="Gentle mineral polish for a brighter smile.",
         image="https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800",
         content="<h2>Gentle whitening the ancient way</h2><p>Yellow ochre is a natural mineral compound traditionally used as a gentle polisher...</p>", order=2),
    dict(number="03", name="Nutmeg", slug="nutmeg", tagline="The Breath Freshener",
         short_description="Anti-bacterial freshness, all day long.",
         image="https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=800",
         content="<h2>The original breath mint</h2><p>Nutmeg's anti-bacterial properties have been used for centuries...</p>", order=3),
    dict(number="04", name="Sea Salt", slug="sea-salt", tagline="The Healer",
         short_description="Nature's disinfectant for gum health.",
         image="https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=800",
         content="<h2>The sea's gift to oral health</h2><p>Sea salt naturally disinfects and neutralizes mouth acid...</p>", order=4),
]

for d in data:
    Ingredient.objects.get_or_create(slug=d["slug"], defaults=d)

print("✅ Success! Total ingredients:", Ingredient.objects.count())