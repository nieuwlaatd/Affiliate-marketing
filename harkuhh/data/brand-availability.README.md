# brand-availability.json: where a US shopper can buy each brand

One row per catalog brand (44), checked 2026-11-30 on official shipping pages, store locators and retailer sites. `null` means not verifiable, never a guess. Two extra fields beyond the brief: `buyOnlinePickup` (order online, collect at a shop) and `hardToGet`. Catalog rows with brand `Electra` use the `Trek` row.

## Filter options this data supports on /bikes
- **Ships to my home**: `directOnline && shipsTo` is not `none`/`null` (33 brands sell direct; 22 lower 48 only, 4 all-US, 3 limited).
- **Test ride at a local shop**: `dealers && testRides` (dealer locator link per brand, approximate counts where the brand states one).
- **Order online, pick up at a shop**: `buyOnlinePickup` (Trek, Giant, Liv, Cannondale, Tern, Specialized, Brompton, Pedego, Yuba, Xtracycle, Priority).
- **Buy at a big-box store**: `retailers` (Amazon 18, Walmart 7, Best Buy 4, Target 2, REI 2, Costco 1, Dick's 1), with one proof URL each.
- **Brand showroom**: `showrooms` (ENGWE, Lectric, Super73, Rad, Ride1Up, Sixthreezero, Addmotor, Pedego, Xtracycle, Priority).
- A state picker (from the Fit Check or a ZIP) can hide bikes whose `shipsTo` excludes the visitor's state.

## Per-bike override
Add an optional `availability` JSON column on `ebikes` (or a small `data/bike-availability-overrides.json` keyed by slug) holding only the fields that differ, merged over the brand row at read time. Needed for: Ride1Up (only the Portola ships to AK/HI), Super73 K1D (not to Hawaii), Trek Fetch+/Loft/Ponto (higher shipping fees), sold-out models, and bikes sold only on Amazon/Walmart.

## Alaska and Hawaii
- **Ship direct to both**: Eunorau (+$500), Rad Power Bikes (select ZIPs, $149), Trek ($200 AK / $225 HI), Addmotor (fee at checkout), Ride1Up (Portola only, $650). Giant and Liv ship to a local retailer there ($250).
- **Hawaii only**: Super73 (not the K1D), DUOTTS (listed in its ZIP table, confirm at checkout).
- **Cannot be shipped there**: ENGWE, Walfisk, SAMEBIKE, VTUVIA, Tenways, Himiway, Heybike, Velowave, Mokwheel, Velotric, Aventon (has some shops there), Lectric, Gotrax, Jetson, Hiboy, Jasion, Xtracycle, Brompton, Cannondale e-bikes.
- **Unclear** (no free shipping or no policy found): Fiido, Sixthreezero, Pedego, QuietKat, Bakcou, Yuba, Priority, Gocycle, Specialized, Gazelle, Urban Arrow, Benno, Tern, DYU.

## Hard to get / fix in the catalog
- Electric Bike Company: bankrupt (Chapter 7, Oct 2025), site now redirects elsewhere. Riese & Muller: left the US (last dealer orders 31 Jul 2026).
- DYU: `dyucycle.com` ships to the EU only. ENGWE, SAMEBIKE and DUOTTS links use the EU domain; the US stores are us.engwe.com, us.samebike.com and us.duotts.com.
- Tenways sells only 3 bikes in the US; Gocycle has a thin US footprint. Rad and QuietKat now belong to Rad Life Mobility after Rad's bankruptcy.
