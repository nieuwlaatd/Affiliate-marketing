"""affiliate_tools: aanmelden en tracking-links beheren via officiele netwerk-API's.

Uitgangspunten (zie RESEARCH.md):
- Eén publisher-account per netwerk, door Dylan met de hand aangemaakt.
- Alleen officiële API's, met throttling en nette retries.
- Schrijvende acties (aanvragen) staan standaard op dry-run.
- Waar geen aanvraag-API bestaat: een aanvraagpakket met vooringevulde tekst,
  zodat de aanvraag met de hand in minuten gebeurt. Geen formulier-bots.
"""

__version__ = "0.1.0"
