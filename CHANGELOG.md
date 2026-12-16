# Changelog

## Version 0.108.8

- Location HUDs - Great Winter Hunt: The Snowball Showdown solver now always outlines likely shapes on the board, and the "Outline likely shapes" option and the text above the board have been removed
- Location HUDs - Great Winter Hunt: The Snowball Showdown solver waits a moment for its best answer before drawing, so the suggested tile jumps around less after each throw
- Ultimate Checkmark: Added the Cerulean Armillary and Cerulean Skyport airship balloons, hulls, and sails

## Version 0.108.7

- Better Gifts: The "Who to gift" button and Winter tree presents tracker now turn off once the Gift Opening Ceremony starts, including in tabs left open through it

## Version 0.108.6

- Location HUDs - Great Winter Hunt: Added an "Outline likely shapes" option to the Snowball Showdown solver, which outlines any shape it's at least 80% sure of and lists its chance above the board
- Location HUDs - Great Winter Hunt: The Snowball Showdown solver now shows how much more likely the best throw is to hit than the next best tile
- Location HUDs - Great Winter Hunt: The Snowball Showdown solver can now suggest a "Planned throw" that's expected to clear the board in fewer throws, even when another tile has a higher chance
- Location HUDs - Great Winter Hunt: Fixed the Snowball Showdown tile labels showing on top of the game's popups
- Location HUDs - Great Winter Hunt: Fixed the golem part tooltips showing behind the golems
- Better Item Details / Better Mice: Item, mouse, and convertible results popups no longer jump up as content loads, whether "Fixed popups" is on or off
- Experiments - Fixed popups: Great Winter Hunt popups, including the Snow Golem launch window, no longer open halfway off the left edge of the screen
- Experiments - Fixed popups: Fixed buttons getting stuck below the screen in shorter windows at Conclusion Cliffs, Draconic Depths, Epilogue Falls, and the School of Sorcery

## Version 0.108.5

- Location HUDs - Great Winter Hunt: Fixed the Animated Snow count showing 0 at Winter Sky Raid
- Better Travel: The Festive Spirit travel reminder now shows when travelling to Winter Sky Raid
- Better Journal: Fixed items with names like "Gifts of the Dragons" showing the wrong item's icon and popup
- Update Notifications: Closing the "Update to vX" notice now hides it for a few days, so it no longer comes back with every new version

## Version 0.108.4

- Location HUDs - Great Winter Hunt: The golem and HUD improvements now work at Winter Sky Raid
- Location HUDs - Great Winter Hunt: Restyled the Magical Holiday Hat and Scarf buttons in the golem launch window, and they now look the same at every location
- Custom Menu: Click the owned count on a pinned convertible to fill in the most you can open (up to 500)
- Custom Menu: Click a pinned item's picture or name to open its item popup
- Better Send Supplies: Click the number in "You can send up to" to fill in the amount to send

## Version 0.108.3

- Better Shops: Trap skins you already own are now collapsed like maxed-out items, so the ones you don't own are easier to find
- Better Shops: Collapsed items now move to the bottom of each shop, above the premium items
- Better Shops: Clicking Buy with a blank quantity now buys one, so Buy then Confirm is enough
- Better Shops: The purchase error (like "Please enter a valid quantity.") now shows right under the quantity buttons and matches the other cost warnings
- Better Shops: The `better-shops-hide-max-owned` flag now hides owned trap skins too, and the new `better-shops-no-collapse-owned-skins` flag leaves owned trap skins alone
- Better Maps: The Scroll Shop for your current location is always first and always open, even if you collapsed it before

## Version 0.108.2

- Location HUDs - Great Winter Hunt: Improved the Snowball Showdown solver's suggestions
- Location HUDs - Great Winter Hunt: Sure-hit Snowball Showdown tiles are now green, and the best throw always shows its chance
- Location HUDs - Great Winter Hunt: Click "Best throw" on the Snowball Showdown solver bar to throw at the best tile
- Location HUDs - Great Winter Hunt: Golem speech bubbles no longer cover the golem's upgrade and Return buttons
- Native Dark Mode: Fixed hard-to-read tooltip titles and the Hailstone reminder in the Great Winter Hunt HUD
- Native Dark Mode: Cancelled Marketplace listings are now tinted red, and added styles for the Marketplace warning bar
- Better Trap Selector: Moved the item description tooltip so it no longer covers the item list, and removed its scrollbar

## Version 0.108.1

- Convertible Opening Buttons / Better Item Details: "All", "All But One" and "Max" now open up to 500 at a time, up from 200, to match the game's new limit

## Version 0.108.0

- Location HUDs - Great Winter Hunt: The Snowball Showdown solver is now on for everyone, including hunters who had turned it off, and shows as soon as the board opens instead of after your first throw
- Location HUDs - Great Winter Hunt: The best Snowball Showdown throw always shows its chance and has a ring around it, and up to two close runners-up show their chance too
- Location HUDs: Added a "Show the Snowball Showdown solver" setting
- Location HUDs - Great Winter Hunt: Added Name and Quantity sorting and a category filter to the Send a Winter Hunt Present dialog
- Better Gifts: Turned on the winter tree presents tracker ("Who to gift" on profile trees)
- Native Dark Mode: Added styles for Winter Hunt presents, the Send a Winter Hunt Present dialog, and the Snowball Showdown shape cards and solver bar
- Native Dark Mode: Fixed hard-to-read help text in the Folklore Forest region dialogs
- Better Item View / Better Mice / Better Quests: Wiki links now say "View on MHWiki"
- Better Friends: Long hunter names in scoreboard search results now wrap, and the search shows a new loading bar
- Minor style tweaks

## Version 0.107.1

- Location HUDs - Great Winter Hunt: Added the "View unblurred calendar" button back to the advent calendar, with this year's picture
- Location HUDs - Great Winter Hunt: The unblurred advent calendar now lines up with the days already opened, and the remaining days fade out one after another
- Custom Menu: Fixed pinned items sometimes showing 0 for items you have
- Fixed large numbers showing with spaces or dots instead of commas in some browser languages

## Version 0.107.0

- Location HUDs - Great Winter Hunt: Added a Snowball Showdown solver. "Show solver" above the board shades each tile by its chance of a hit and shows the best throw, and "Show all percentages" puts the number on every tile. It starts on for hunters using the Snowball Showdown Helper userscript, and replaces that script's markers
- Location HUDs - Great Winter Hunt: The Snowball Showdown solver also asks api.mouse.rip for an answer, and the chances stay dimmed after a throw until the game shows where it landed
- Location HUDs - Great Winter Hunt: Removed the "View unblurred calendar" button from the advent calendar
- Better Gifts: Added a winter tree presents tracker, turned off until the Great Winter Hunt starts
- Better Maps: Attraction rates now come from api.mouse.rip's own data, and mice that need a charm show it with the cheese
- Better Maps: Mice listed under more than one location on the Sorted tab now show their attraction rate at each location instead of their best rate anywhere
- Better Item View: Drop rates now come from api.mouse.rip, and drops that are guaranteed show as 100%
- Better Item View / Better Mice: Loot lists now include charms and other drops for the mice that really drop them, instead of hiding them for every mouse
- Better Journal: Fixed Journal History repeating an entry where the game's own pages end
- Better Journal: Fixed the oldest Journal History entries sometimes being out of reach in the pager
- Better Journal: Journal History no longer waits on the game for more than a few seconds before paging
- Better Journal: Desert heater entry images are now sized like crafting entries
- Better Travel: Fixed the travel dropdown staying empty when the location list didn't load at startup
- Keyboard Shortcuts: Unset shortcuts now show nothing instead of "undefined"
- Native Dark Mode: Added styles for the advent calendar header and rewards
- Location HUDs - Fiery Warpath: Lightened the HUD text so it's easier to read
- Game and player text, like hunter names and imported shortcut labels, is now always added to the page as text, never as markup
- Item abbreviation search: Fixed other tools, like MH-Tools' Best Setup bookmarklet, seeing the search terms in trap component names
- Firefox 115 or newer is now required

## Version 0.106.2

- Native Dark Mode: Fixed hard-to-read mouse names and charm counts in the Fiery Warpath tooltips
- Location HUDs - Fiery Warpath: The streak help now shows as a plain tooltip above the counter instead of a clipped speech bubble
- Better Maps: Joining a map now stars it and opens it, including when requesting an invite from someone who already invited you
- Better Maps: Fixed the Travel buttons on the Hunters tab, including for hunters at event locations
- Better Maps: Travel buttons now tell you when you can't travel to a location
- Better Maps: Fixed errors when switching map tabs before the map finished loading
- Better Maps: Fixed an error adding the Relic Hunter travel button when its location couldn't load
- Better Journal: Journal History now loads only the page you're viewing, so it uses much less memory
- Better Journal: Journal History keeps your newest 125,000 entries. If you have more, it asks before deleting the oldest and lets you export them or keep them all
- Better Mice: Fixed an error on the prize claim page
- Better Travel: Fixed the travel menu when location data couldn't load
- Favorite Setups: Fixed an error when the game was too busy to load your mobile favorites
- Wisdom in Stat Bar and Rank-Up Forecaster: Now show your last wisdom count when the game can't load it
- Item abbreviation search: Added 31 abbreviations, including CCDT, CDT, DSC, OESB, ULC, RULC, SWJC, and ASC. GG now finds Glowing Gruyere instead of Glacier Gatler, and CC only finds Condensed Creativity
- Fixed an error when leaving the settings page before it finished loading
- If both the browser extension and the userscript are installed, the newer one runs
- Expired cached data and databases left by old versions are now cleaned up once a day

## Version 0.106.1

- Native Dark Mode: Fixed the toothlet and printing paper counts on the trap selector

## Version 0.106.0

- Better Gifts: Added a Recent Friends button that picks your most recently active friends
- Better Gifts: Clicking the "return N more free gifts" count opens the Gift of the Day with recent friends picked
- Better Maps: Added a refresh button next to the map name that keeps you on your current tab
- Better Maps: Fixed mouse images and catch dates on Wanted posters
- Catch Rate & Minlucks: 100% is now only shown for a guaranteed catch
- Catch Rate & Minlucks: A third click on a column header resets the sort
- Shortened the quick select button labels in the gift selector and map invite dialog
- Better Trap Selector: Removed the toothlet and printing paper counts, since the game shows them now
- Minor style tweaks

## Version 0.105.1

- Fixed settings getting overwritten when both the browser extension and the userscript are installed. Only one copy now runs, and a popup asks you to remove the other
- Better Maps: Fixed the goals and environments blocks getting squeezed when another script adds to the map. Anything it adds now goes on its own row
- Minor style tweaks

## Version 0.105.0

### Added

- Better Friends: Added private notes on hunters, shown on their profile, hover profile, Friends page, and map Quick Send panels, with Friends page search matching note text
- Better Maps: Raised the invite dialog's selection limit to 60 hunters, sent as invites of up to 12 a few seconds apart and grouped by invite in the selected list, and added buttons to select random friends or active hunters in your location
- Better Maps: Added a show more link to the MHCT attraction rate lists
- Better Marketplace: Added an option to hide the High Value, Frequently Traded, and In Demand lists
- Better Gifts: Friends who haven't played in a month are left out of the gift selector and random picks, with a Show link to see them. Turn it off with the `better-gifts-show-inactive-friends` feature flag
- Better Gifts: Added a sort by name or last active to the All Friends list in the gift selector
- Better Gifts: The "Done!" panel now fades out a couple of seconds after sending or claiming gifts, staying open while hovered or when a gift couldn't be sent. Turn it off with the `better-gifts-keep-results` feature flag
- Better Quests: Added the best bait for each open M400 objective, using MHCT attraction rates
- Location HUDs - Halloween: Added how many hunts your remaining Mousedrake Roots will take to brew, shown once the cauldrons are shutting down
- Experiments: Added Fixed popups, which keeps popups centered in the window while you scroll unless they are too tall to fit

### Fixed and Updated

- Better Journal: Journal history entries now only show the year when older than six months
- Favorite Setups: Fixed mobile favorites missing their power type
- Better Marketplace: The item name now opens the item view, and the marketplace comes back where it was when the item view closes. This replaces the Wiki link next to the name
- Better Marketplace: Moved the estimated value of owned items below the browse table
- Better Maps: Fixed the Sorted and Plan tabs landing in the wrong tab row when a map preview is open over the invites or community list
- Better Mice: Cleaned up the mice stats row borders and thumbnail spacing
- Dark Mode: Added styles for the map hunter tooltip, invite dialog group counts, and the empty gift selector
- Dark Mode: Profile buttons now use the gold game button style and the no-team image is hidden
- The update available notice now opens the store page for your browser when clicked
- Minor style tweaks

## Version 0.104.0

- Fixed the errors with Catch Rate Estimator, sending supplies, and other features
- Better Marketplace: Added the average price, trade volume, and 7-day trade volume above the price charts
- Custom Menu: New journal entries now show after opening convertibles from pinned items
- Better Maps: Removed the Maptain and Duster info from completed maps
- Better Maps: Fixed map confirm dialogs moving when scrolling
- Dark Mode: Added dark mode styles for map invite settings and the Contact Us form
- Minor style tweaks

## Version 0.103.5

- Location HUDs - Gloomy Greenwood: Fixed the Apothecary shop layout and the reward popup staying open over the shop
- Minor style tweaks

## Version 0.103.4

- Fixed the game sometimes freezing on a white page while loading during a tournament

## Version 0.103.3

- Catch Rate & Minlucks: Fixed the page freezing on load for some players
- Catch Rate & Minlucks: The Trap Effectiveness meter shows the game's rating again by default

## Version 0.103.2

- Better Shops: Fixed requirements, like Adventure completion, increasing with the quantity, and limited the quantity field and buttons to an item's purchase limit
- Location HUDs - Floating Islands: Fixed the Sky Map sometimes not updating after a reroll

## Version 0.103.1

- Catch Rate & Minlucks: Catch rates are now back to being green only for a guaranteed catch
- Catch Rate & Minlucks: The Trap Effectiveness meter now uses your actual catch rate by default

## Version 0.103.0

### Added

- Better Item Details: Added which mice drop the item, with drop chances
- Better Item Details: Updated the item display slightly
- Better Maps: Added the Beta option "Quick send SUPER|brie+ to the Maptain" to send from the map sidebar
- Better Mice: Added what the mouse drops, with a location picker
- Better Mice: Redesigned the mouse view and added a catch count with your crown
- Better Shops: Made costs dynamically update when entering a quantity
- Catch Rate & Minlucks: Added attraction rates for your current stage and cheese, using charm-specific rates when available
- Catch Rate & Minlucks: Made the columns sortable and added a summary row for overall catch rate
- Custom Menu: Added a refresh button for pinned item quantities and aura timers for items like SB+ supply packs
- Custom Menu: Added Favorite Setups, Journal Logs, and Keyboard Shortcuts as top menu item options
- Custom Menu: Added a location HUD toggle, Spring Egg Hunt Helper, and uncaught mice at your location as top menu item options
- Custom Menu: Added the ability to customize the Info bar section and made the editor more friendly on mobile
- Custom Trap Selector: Added reordering and hiding the blocks under your trap, including trap stats, effectiveness, auras, Favorite Setups, and Catch Rate & Minlucks
- Dark Mode: Added the Beta option "Tint journal entries" to use event and location colors
- Dark Mode Color Schemes: Added dark and light color schemes, and theme presets with a matching background, shield, horn, and HUD (Experimental)
- Favorite Setups: Redesigned the setups list and editor, and added saving setups for a location or a whole region
- Max Title: Moved the three Fabled title experiments into the "Show" picker with "Custom text", "Random title", and "Completed progress bar" options
- Added an update notice when a new version of MouseHunt Improved is available

### Fixed and Updated

- Better Inventory: Made alphabetical sorting always on, with the `better-inventory-no-sort` feature flag to turn it off
- Better Maps: Made attraction rates show by default, with the `better-maps-ar-toggle` feature flag to bring back the toggle
- Better Maps: Fixed rare maps not matching their map groups in the Sorted tab
- Better Maps: Grouped completed goals in the Goals tab and added minlucks to mouse popups
- Better Maps: Made locations collapsible in the Sorted tab, with new sort controls
- Better Maps: Updated map groups and Halloween attraction rates
- Better Marketplace: Made whole rows clickable in the listings and history tabs
- Better Mice: Fixed catch totals showing 0 on the mouse stats pages
- Better Send Supplies: Added slight spam protection to partially nerf rapid quick sends
- Better Send Supplies: Added arrow and scroll wheel stepping to the quantity
- Better Trap Selector: Made larger skin images the default, with `better-trap-selector-no-larger-skin-images` to turn them off
- Better Trap Selector: Made unowned skins visible by default, with `better-trap-selector-no-unowned-skins` to hide them
- Better Travel: Added cursed and twisted location names to the travel menu and search
- Better UI: Added scrolling offscreen dialogs into view
- Better UI: Moved reversing the Daily Draw order to the `better-ui-reverse-daily-draw` feature flag
- Convertible Opening Buttons: Combined the opening options into the '"Open All But One" button' picker
- Convertible Opening Buttons: Made the module always on, with options to turn each button off
- Custom Menu: Hid quantities for pinned items you have none of and shortened aura timers
- Dark Mode: Refreshed colors
- Hide Page Elements: Made the module always on, with options to turn each change off
- Hide Page Elements: Removed the "Hunters & Friends Online bar" option, now that they're Custom Menu items
- Hover Delays: Made the module always on, with options to turn each delay off
- Hunter ID Shortcuts: Made the module always on, with options to turn each shortcut off
- Item Abbreviation Search: Made abbreviation search always on, with the `no-enhanced-search` feature flag to turn it off
- Journal Privacy: Moved hiding names rather than blurring to the `journal-privacy-transparent` feature flag
- Location Dashboard: Moved into Custom Menu instead of a separate module
- Location Dashboard: Updated progress after location actions, not just hunts
- Location HUDs - Burroughs Rift: Fixed the HUD sometimes not loading
- Location HUDs - Cerulean Skyport: Fixed large intel counts overlapping the progress bar
- Location HUDs - Halloween: Fixed the Spooky Shuffle tracker showing last year's cards
- Location Timers: Listed every upcoming stage through a full rotation and updated Balack's Cove's labels
- Settings: Moved Beta options from Experiments into each module's settings
- Settings: Clarified setting labels
- Settings: Made the settings page load faster
- Show Auras: Moved the layout and visibility controls into Custom Trap Selector
- Fixed collapsed sections not staying collapsed across views and page loads
- Fixed the item page link for items without an inventory tab
- Fixed toggles like "See more friends" undoing themselves after visiting camp
- Improved loading so a module error or unavailable data API doesn't stop the rest of MouseHunt Improved
- Made miscellaneous fixes to mouse stats, profile scoreboards, travel reminders, item details, location HUDs, and settings
- Made minor style fixes

## Version 0.102.0

### Added

- Custom Menu: Added pinning traps, bait, charms, potions, and recipes. Arm or disarm traps, bait, and charms, brew potions, and craft recipes straight from the top menu
- Custom Menu: Grouped weapons, bases, and recipes by category in the item picker
- Location HUDs - Floating Islands: The Sky Map now warns you when you choose an island without a Warden or Paragon, or one where the shrine isn't the first tile. There are also new indicators for the Wardens and Paragons on your map
- Better Maps: Added invite buttons to the empty hunter slots on maps you own
- Better Marketplace: Made item names in the listings and history tabs open the item
- Better Marketplace: Added a collapse toggle to the Markethunt userscript's price chart
- Beta Features: Added section shortcuts to King's Crowns

### Fixed and Updated

- Better Maps: Renamed "Quick grabs" to "Guaranteed attraction" in the experimental Plan tab, made it collapsible, and hid the Travel button for setups at your current location
- Better Maps: Removed leaving mice out of the plan in the Plan tab
- Better Maps: Fixed the Floating Islands sky map highlighting
- Better Inventory: Compacted the sort and filter controls, simplified the bait filters, and removed the reset link
- Better Inventory and Better Mice: Kept the category menus visible while scrolling
- Better Inventory: Split the Magic Essence craft warning onto two lines
- Custom Menu: Selected the quantity when opening a pin with a single item, so Enter opens it right away
- Data Exporters: Fixed CSV exports breaking on values with quotes, fixed duplicate downloads after fetching again, and fixed large catch and miss counts in the mice export
- Better Journal: Compacted sent gift entries in the single-column journal, removed the lantern link from Labyrinth clue entries, and sized highlight badges to fit at larger font sizes
- Minor style tweaks to journal borders, profile traps, the Labyrinth HUD, and Dark Mode

## Version 0.101.0

### Added

- Custom Menu: Added pinned items: pin convertibles and message items to the top menu to open them from anywhere, one item per pin or several in a group
- Custom Menu: Added a Dark Mode toggle that can be added to the top menu
- Custom Menu: Added the links Better Mice and other modules add to the main menu as top menu options
- Custom Menu: Added items from modules that are turned off to the editor, with a button to turn the module on and add the item
- Hide Page Elements: Added an icon to the Sidebar menu tab, so Custom Menu can show it as an icon
- Dark Mode: Added styling for the Living Garden recipes popup and the Location Dashboard refresh list

### Fixed and Updated

- Better Mice: Updated power type mastery on King's Crowns to use the game's mastery groups, and combined the two power type settings into one, which is off by default
- Better Mice: Moved the power type icons on King's Crowns mice to the top right, away from the favorite star
- Better Mice: Fixed King's Crowns showing two crown summaries
- Better Mice: Fixed King's Crowns hiding every crown group when used with the MH: Profile+ userscript. Better Mice now leaves King's Crowns alone when Profile+ is installed, or when its crown settings are turned off
- Favorite Setups: Fixed Power Bonus icons missing when picking items, and kept power types on the same line as the stats
- Better UI: Evened out the spacing in the trap selector sidebar and tidied the bait quantity badge
- Dark Mode: Fixed the page background around the content
- Fixed clicking a member's name on the team page doing nothing
- Fixed the item search showing "no results" when the groups were just collapsed
- Updated module names and settings categories to all use title case, such as Hide Page Elements, Hover Delays, and Hunting & Traps
- Moved Metric Units to Personalization, and Image Upscaling & Transparency to Advanced
- Settings: Updated the Custom Horn, Custom Shield, background, and other dropdown settings to use the same title size as the rest of the modules

### Removed

- Removed the Quick Items Menu module. Your Quick Items menu is turned into a Custom Menu pin automatically
- Removed the Quick Send Supplies module. It is now a setting in Better Send Supplies, alongside the pinned items. Your existing setting carries over, and Better Send Supplies is turned on if you were using Quick Send Supplies
- Settings: Removed copying a link to a setting when clicking its name

## Version 0.100.7

- Better Mice: Fixed attraction rates and MHCT links not showing on mouse popups
- Better Item Details: Fixed drop rates and MHCT links not showing on item popups
- Better Item Details: Fixed drop rates under 1% being hidden, and other drop rates being rounded down
- Favorite Setups: Fixed search not filtering items when editing a setup
- Better Maps: Fixed a hunter's tooltip disappearing before you could click the Profile button

## Version 0.100.6

- Better Trap Selector: Fixed the Denture and Printing Press bases being sorted by their uncharged stats
- Better Trap Selector: Fixed real base stats not updating after changing the sort or searching
- Better Trap Selector: Fixed the armed Denture or Printing Press base showing its uncharged stats
- Better Trap Selector: Printing Press bases now only show their boosted stats in Folklore Forest
- Better Trap Selector: Fixed Power Bonus and Attraction Bonus missing their percent sign and better/worse highlighting on boosted bases
- Better Trap Selector: Added Power Bonus and Attraction Bonus to the saved Prestige Base and Rift Hailstone Singularity Base stats
- Better UI: Long item descriptions in the trap selector now scroll instead of overflowing

## Version 0.100.5

- Better Travel: Fixed the Map tab sending you back to Simple Travel
- Dark Mode: Improved the team page, team member journals, and Train tournament header
- Dark Mode: Fixed item descriptions with green or red text being hard to read
- Dark Mode: Added styling for the Export Data popup
- Minor style tweaks

## Version 0.100.4

- Hunter ID shortcuts: Fixed Copy ID saying "Copied!" without changing the clipboard in some browsers
- Favorite Setups: Fixed a potential issue where reordering, editing, or deleting setups could drop or delete the wrong setup if favorites were changed in another tab
- Dark Mode: Fixed unreadable text in the King's Calibrator upgrade section
- Fixed a failed update possibly restoring an older settings backup

## Version 0.100.3

- Dark Mode: Fixed favorite friends in the Send Free Gifts tab always being highlighted

## Version 0.100.2

- Better UI: Click the current page number on scoreboards and the friends list to jump to a specific page
- Hunter ID shortcuts: The copy ID button stays visible while moving the mouse from your profile picture to the button
- Hunter ID shortcuts: Copying your ID works in browsers that block the clipboard, and shows "Copy failed" instead of silently doing nothing
- Minor style tweaks

## Version 0.100.1

- Better Mice: Added a crown summary to King's Crowns, with how many mice you have at each crown tier
- Better Mice: Added silver crown counts by power type to King's Crowns. Click a power type to show only those mice, and hover a mouse to see its power type
- Better Mice: King's Crowns groups can be collapsed
- Better Mice: Added catch, miss, and total counts to each mouse stats category
- Better Item Details: Clicking an item on a hunter's profile Items tab opens the item popup
- Better Maps: Map previews from invites and Community Maps get the Better Maps tabs and styling
- Better Maps: Fixed completed goals on scavenger hunts not being styled as completed
- Better Trap Selector: The Name and Qty sorts use text tiles
- Show Auras: Jet Stream and Millenniaura only show an expiry warning in their last 6 hours
- Quick Items Menu: Pinned items load in one request and are cached for a day, with quantities kept up to date as you play
- Gift links in inbox: Gift links are only fetched once on page load
- Experiments: Added Better Inventory sorting and filtering controls, and a Favorites tab to collect starred items. The sorting controls replace the old trap sorting experiment, and stay on if you had it turned on
- Dark Mode: Fixed the hunter ID copy text on profiles
- Connections to the MH Improved API and image servers are opened earlier on page load
- Your account timezone is now cached for two weeks instead of being fetched on every page load
- Minor style tweaks

## Version 0.100.0

### New Features

- Custom Menu: Drag and drop to reorder the top menu, hide items you don't use, and add links from the Camp / Travel / Inventory menu. Some items have extra options, like hiding unread counts or the SUPER|brie+ "Get More" label
- Quick Items Menu: Added a top menu dropdown to quickly open or use your pinned convertibles and message items, like Kilohertz Processors and Scrambles
- Hide page elements: Added an option to hide the Hunters Online / Friends Online bar above the HUD
- Location HUDs - Zugzwang's Tower: Added quick toggles for SUPER|brie+, Checkmate Cheese, and the Mystic and Technic Pawn Pinchers
- Location timers, Rank-Up Forecaster, and Item abbreviation search are no longer experiments and can be turned on in the regular settings
- Feature Flags: Added `infinite-super-brie` to show ∞ for your SUPER|brie+ quantity

### Settings

- Your existing settings are carried over wherever options were combined or moved
- Reorganized the settings categories into Always loaded, Personalization, Hunting & traps, Inventory & shops, Journal & stats, Travel & locations, Location HUDs, Maps & challenges, Friends & gifts, Beta & experiments, and Advanced. Hide & Simplify and Navigation & Utilities are gone, and their modules moved to the categories that fit them
- Added an "All" settings category
- Search shows matching options of modules that are turned off
- Options in bigger modules are grouped under headings, like General, Skins, Codex, and Bases in Better Trap Selector
- Grids of toggles, like Hide page elements and Ultimate Checkmark, are laid out in an easier-to-read grid
- Added a searchable item picker with images for item settings, including Quick Send Supplies and Better Send Supplies
- Custom Background, Horn, HUD, and Shield previews are shown in the item picker
- Links to settings keep working when a module changes category, including old links
- Rewrote module names, descriptions, and setting titles to be clearer and more consistent
  - Renamed Better Items to Better Item Details, Enhanced Search to Item abbreviation search, Gifts in Inbox to Gift links in inbox, Inventory Open Buttons to Convertible opening buttons, Inventory Lock and Hide to Inventory locking & hiding, Journal Progress Log Tracker to Journal log tracker, Lucky Golden Shield Duration & Reminder to Lucky Golden Shield timer, Timers to Location timers, and Data Exporters to Data export
- Better Maps: The two "Default to Sorted tab" options are now one Open Sorted tab option: never, for categorized maps, or always
- Show Auras: The list and icons-only options are now one Aura layout option: grid, list, or icons only
- Better Journal: Removed the option to highlight rare mouse catches
- The Journal Privacy toggle, Location HUD toggle, Sidebar dropdown, gift selector option, and Hide SB+ Get More are now set in Custom Menu
- Removed Inline Wiki. The Wiki link opens the wiki in a new tab
- Combined related modules to shorten the settings list
  - Better Trap Selector: Quick Filters and Sort, Trap Selector Special Effects, Real Base Stats, Base Item Counters, and Better UI's skin, codex, and gradient options
  - Codex position is now one option: at the bottom, where the game puts it, or hidden (replaces Hide Codices)
  - Hide page elements: Hide Sidebar, Hide ads, Hide Share Buttons, Hide Footer, Hide Game Info Bar, Hide News Ticker, Hide Daily Draw, and Hide Daily Reward Popup
  - Hover delays: Delayed Menus and Delayed Tooltips
  - Hunter ID shortcuts: Copy ID Button and Paste Hunter ID
  - Show Adventure Book is now an Adventure Book item in Custom Menu, hidden by default
  - Big Timer is now always on in Better UI. Click the horn countdown to switch sizes
  - Replace Favicon is now an option in Better UI
- Better Marketplace: The value column and last-viewed highlighting options are now always on. Turn them off with the `better-marketplace-no-value-column` and `better-marketplace-no-highlight-last-viewed` feature flags
- Better Shops: Removed the option to hide items at their inventory limit. Turn it back on with the `better-shops-hide-max-owned` feature flag
- Better Travel, Better Maps, Better Quests, and Better Tournaments: The Travel Window, environment icon shortcut, map solver links, Community Maps cleanup, M400 helper, and inline tournament times are always on now. Each can be turned off with a feature flag
- Favorite Setups: Setups for your current location are always shown at the top. Turn this off with the `favorite-setups-no-location-favorites` feature flag
- Better Journal: Removed the minimal loot icons option. Turn it back on with the `better-journal-icons-minimal` feature flag
- Catch Rate & Minluck: Removed the catch rate indicator option. Turn it back on with the `cre-show-trap-highlight` feature flag
- Journal log tracker: The countdown on the journal button is always shown now
- Location Catch Stats: Rows are colored by crown by default
- Better Trap Selector: Removed the Hide item description tooltips option. Tooltips are now hidden automatically on phones and other small touch screens
- Quick Send Supplies and Better Send Supplies now share one list of pinned items
- If you'd changed any of the options that are now feature flags, the update popup lists the flags that keep them the way you had them, with a button to add them

### Fixes and Improvements

- Dark Mode: Unified input styling and improved popup, supply, header menu, journal preview, and trap selector tooltip colors
- Location HUDs - Cerulean Skyport: Adjusted intel bar color thresholds, and the animations are skipped when Stabilize Airship is on
- Show Auras: Improved the expiring aura position and aura grid layout
- Better UI: Fixed adventure book completion styling, including in dark mode
- Better UI: Fixed trap stat math staying visible after tapping a stat on phones and tablets
- Convertible opening buttons: Fixed the item popup reopening after opening items
- Wisdom in Stat Bar: Fixed wisdom not showing with some number formats
- Better Journal: Removed custom colors for Chrome and Snowball Charms
- Better Journal: Improved journal history pagination and loading
- Better Journal: Fixed double bullet points in some journal lists, and weapons and bases in lists like the Floating Islands trap preset entry are now linked
- Improved error handling when data fails to load
- Minor style tweaks

## Version 0.99.15

- Many settings now apply without a refresh, including Dark Mode and custom appearance options
- Settings that need a refresh show a reminder with a Refresh button. Undoing the change clears the reminder
- Reorganized and renamed the settings categories
- Better Journal: Highlighted Cerulean Skyport raid chests and more rare drops, with rare chests shown in gold
- Dark Mode: Fixed light backgrounds and unreadable text across the game, including when other modules are turned off
- Better Journal: Custom item colors also apply in dark mode
- Better Gifts: Fixed "1 free gifts" wording in the gift selector
- Hide page elements: The sidebar stays hidden when changing pages
- Fixed conflicts between Hide Daily Draw and Gifts in Inbox when either is turned off
- Minor style tweaks

## Version 0.99.14

- Better Maps: Added an experimental **Plan tab** to help you choose locations, stages, and cheese for your remaining map mice
- Better Maps: Solver links skip caught mice, and Sorted tab popups stay on screen
- Better Travel: Favorite locations appear first on the travel page and in Simple Travel. You can click anywhere on a location tile again
- Better Marketplace: Price history charts load when opened and remember if you left them collapsed
- Better Inventory: More Magic Essence warnings, with suggestions for other recipes
- Better Journal: Item links support plural names, and Zokor Stealth-loss entries show which Thief Base you used
- Location HUDs - Cerulean Skyport: Raid progress bars change color as you gather intel
- Location HUDs - Gnawnian Express Station: The train board remembers if you left it open or minimized
- Location HUDs - Zokor: The Thief Base toggle shows the mode you’re switching to
- Keyboard Shortcuts: Escape cancels an edit, and Backspace or Delete clears the shortcut. The "edit them here" settings link opens the editor
- LGS Reminder: Shows minutes during the last hour and "Expired" when your shield runs out
- Show Auras: Only flags auras expiring within a day. Dates use your local format
- Updated error page styles and fixed extension errors on those pages
- Improved Image Upscaling performance
- Favorite Setups: Crafting or buying missing bait or charms clears the warning. Empty bait and charm slots now disarm those items
- Favorite Setups: Setups with unowned charms or bait now arm without them instead of being blocked
- FLRT Helper: Fixed the Maptain's hunter ID sometimes being filled in from an older map, and items going to a previously searched hunter
- Favorite Setups: The quantity and stats share a row in the item picker, so the cards are shorter
- Show Auras, Floating Islands, and Better Mice: Fixed timers when your account and computer use different time zones
- Better Journal: Fixed "I checked my trap…" wording and added a color for Mythical Rainbow Diamonds
- Better Gifts: Fixed the "ignore bad gifts" setting and the send confirmation’s close button
- Better Send Supplies: Enter no longer reloads the page, pasted searches work, and Max sends the right quantity
- Quick Send Supplies: Fixed duplicate sends and page reloads when pressing Enter. Failed sends keep your entered quantity
- Better Shops: Quantity buttons update the purchase total, and shop styles stay on shop pages
- Custom Background: Event backgrounds appear again when set to Default. Fixed the cyan background’s side columns
- Custom Camp Background: The camp gradient no longer appears on other pages
- Custom Shield: Fixed shields for titles with spaces, like Grand Duke
- Inventory Lock and Hide: Hidden items stay hidden in the trap selector. Item buttons update when you use the bulk Lock/Hide buttons
- Inventory Buttons: "Open all but one" respects the 200-item limit
- Journal Changer: Fixed issues with location themes and Randomize. Themes chosen in the game’s selector are remembered
- Journal Privacy: Names stay hidden as new entries appear
- Keyboard Shortcuts: Disarming your charm no longer disarms your bait
- LGS Reminder: Warning colors clear when you extend your shield
- Location Catch Stats: Fixed duplicate popups after clicking twice. Failed loads no longer show as "no mice"
- Quick Filters and Sort: Changing the sort keeps your filter, and changing the filter keeps your sort
- Real Base Stats: Updates more reliably when you change your trap
- Ultimate Checkmark: Fixed chest images and categories marked complete too soon
- Wisdom in Stat Bar: Shows your current wisdom after each hunt when auto-refresh is on
- Hover Profiles: Clicking a profile link no longer reloads its open hover card
- Copy ID: Only shows "Copied" after a successful copy
- Dark Mode: Fixed styles for inventory confirmations, gift selectors, update summaries, and shop stat borders
- Other small fixes and style tweaks

## Version 0.99.13

- Better Mice: Prize mice (Leprechaun, Mobster, High Roller, Snooty, and Treasurer) now show their catch history and cooldown status in the mouse view, and the Prize History page has been updated
- Better UI: The Team page now shows member journals even when the team isn't in a tournament, and members' trap setups are shown as images instead of a text list
- Better UI: Added an experiment that adds an "On Maps" tab to the Friends page showing which friends are currently on treasure maps
- Better Journal: Item names mentioned in entry text now get links, icons, and hover cards, loot listed inline after a colon (like the Polar Vortex Trap squall or the refractor bases) is formatted as a list, Polar Vortex Trap entries now show the trap image with the standard entry layout, and fixed the missing space after "secured this vault!" when defeating the Empyrean Empress
- Better Journal: Added a `show-lucky-icon` feature flag to show the luck icon after lucky catch text
- Better Quests: The M400 helper now also supports the M400 Bait Research assignment, the travel button now points at your next incomplete step, and assignment progress bars got improved styles and dark mode support
- Better Inventory: The trap sort and filter controls now match the game's native filter pills, show how many items match the current filters, and have a Reset link; the Special filter now includes items that have a special effect in any location, not just your current one
- Location Catch Stats: Added a refresh button to the stats popups
- Quick Filters and Sort: Cheese can now be sorted by quantity in the trap selector
- Hover Profiles: Fixed profile hover cards sometimes appearing after the cursor had already moved away
- Better Maps: Fixed Goals tab enhancements not loading after a game update renamed the tab
- Better Maps: Fixed the mouse/environment info popup getting stuck on screen and covering the mice list when the map opened straight to the Sorted tab
- Better Maps: Claiming a consolation prize now asks for a confirming second click, since it removes you from the map and can't be undone
- Table of Contents: The encyclopedia simulator now accounts for the Gold Foil Printing upgrade, which doubles the Gnawbels earned from book rewards
- Ultimate Checkmark: The 2023 Gilded Treasure Chest and its rare version are no longer counted as required chests, since they can no longer be obtained
- Minor style tweaks

## Version 0.99.12

- Cerulean Skyport: HUD animations are now disabled when the game's Stabilize Airship option is checked
- Favorite Setups: Setups with items you no longer own are now flagged — missing items are highlighted in red, and arming a setup with missing items shows a warning instead of the game throwing an error
- Favorite Setups: Updated styles
- Gifts in Inbox: Fixed the Gift Links tab disappearing after sending a raffle ballot or claiming a tournament prize from the inbox
- Journal icon and upscaled image styles now update automatically between releases, with the bundled copies kept as a fallback
- Stopped downloading the unused map-groups and ultimate-checkmark data files, and cleaned up their cached copies
- Minor style tweaks

## Version 0.99.11

- Better Journal: Fixed an error that could break journal mouse images when mouse data failed to load
- Better Journal: Hid the date on Cerulean Skyport chrome trigger entries
- Fixed failed data fetches being cached as empty, which could cause errors until the next refresh

## Version 0.99.10

- Cerulean Skyport: The raid intel dialog now highlights your current raid
- Better Tournaments: Fixed hovering over your rank to see your scoreboard page only working on tournament scoreboards instead of all of them

## Version 0.99.9

- FLRT Helper: Fixed the Return to Maptain button not appearing when opening a chest from the map screen
- Skyport Star Tracker: Added a refresh button to the tracker panel and a clearer retry message when catch data fails to load

## Version 0.99.8

- Better Maps: Fixed the refresh button missing from the My Invites tab
- Skyport Star Tracker: Corrected which raid mice require Aurora Bocconcini

## Version 0.99.6

- Added the **Skyport Star Tracker** module (off by default): a draggable panel showing which mice you still need to catch for each Cerulean Skyport raid, with per-raid progress added to the View Raid Intel dialog, live updates as you hunt, and a Crownstar mode that tracks 10 catches of each mouse instead of 1
- Cerulean Skyport: Added raid favorites — star raids in the raid choice dialog and the ships heading to a favorited raid's location are highlighted when choosing a ship
- Cerulean Skyport: The View Ledger journal button now also appears on completed raid entries, not just shipments
- FLRT Helper: Fixed sending items doing nothing when the maptain hadn't been auto-detected — items now go to whoever is shown in the hunter search, the maptain lookup no longer requires Better Maps to have cached the map (or expires after a few days), Magic Essence correctly shows as sendable SUPER|brie+, failed sends are now marked instead of showing as sent, and the popup explains itself when there's nothing tradable or no maptain found
- Better Journal: Fixed full-size mice images sometimes showing a thin border at some zoom levels
- Better Journal: Fixed catch entries reading "an Captain Crook" — removing the mouse's weight now corrects the "a"/"an" to match the mouse name
- Dark Mode: Fixed a handful of dark mode styles applying even when dark mode was off
- Minor style tweaks

## Version 0.99.5

- Better Maps: Split the Port group back out of Dock on Cerulean Skyport and Corsair Chaser maps, with the Quarrelsome Quartermaster marked as a Sky Raider Romano catch
- Better Maps: Fixed the Relic Hunter hint travel button sometimes being added twice
- Better Journal: Map clue and Fulmina's Gift journal links now use brighter, more readable colors in dark mode
- Dark Mode: Fixed completed gift rows in the inbox being hard to read

## Version 0.99.4

- Cerulean Skyport: Added a "View Ledger" button to completed shipment journal entries, and clicking the airship now opens the shipment log
- Better Maps: Added current area highlighting to the Sorted tab on Cerulean Skyport maps, marking the area you're hunting in and its boss when using Aurora Bocconcini Cheese, and merged the Port group into Dock for Cerulean Skyport and Corsair Chaser maps
- Better Maps: Fixed several Sorted tab issues — getting stuck loading, showing the previously viewed map's mice, and sorting by attraction rate in the location view
- Better Maps: Fixed "Show map goals in sidebar" adding goals to the sidebar when the setting was turned off, and improved reliability of sidebar map goals and Floating Islands map handling
- Better Journal: Full mice images now mask out the white image background instead of drawing a border, and the separate "Full mice images (no border)" setting has been removed
- Minor style tweaks

## Version 0.99.3

- Better Maps: Fixed mice missing from the Sorted tab on Draconic Depths, Folklore Forest Grand Tour, and Origin of Dragons maps

## Version 0.99.2

- Better Maps: Fixed several rendering issues, including duplicate attraction rate badges, the quick invite box duplicating, and the Goals tab reinitializing when map data reloaded
- Better Maps: Added a Reset Sort button to the Sorted tab
- Better Journal: Added loot list support for reward claim entries
- Dark Mode: Updated styles and applied masking to full-size mice images in journal entries
- Minor style tweaks

## Version 0.99.1

- Updated Better Tournaments styling
- Updated Dark Mode tournament journal entry styling

## Version 0.99.0

### New Beta Features

- Added **Enhanced Search** for fuzzy and abbreviated searching in Inventory, Marketplace, Send Supplies, and Trap Selector — search "ESB" to find Empowered SUPER|brie+, for example
- Added **Timers** to the Camp menu dropdown, with countdowns for Forbidden Grove, Balack's Cove, Seasonal Garden, and Toxic Spill

### Better Maps

- Added sorting for 25 map types, including Bristle Woods Rift, Burroughs Rift, Furoma Rift, Gnawnia Rift, Icebreaker, Labyrinth, Mousoleum, Muridae Protector, Toxic Spill, Tribal Isles, Valour, and Zugzwang
- Updated sorting data for 30 existing map types, including Cerulean Skyport, Draconic Depths, Folklore Forest, Fort Rox, Queso Canyon, Rift maps, Sky Palace, and Whisker Woods Rift
- Added the **Default to Sorted tab (only if map is categorized)** setting
- Improved map rendering, scroll shops, drag-to-highlight, and recovery when map data arrives late

### Location HUDs and Catch Stats

- Redesigned Location Catch Stats with all-location completion progress, expandable per-location mouse details, crown counts, reversible catch-count order, and a **Use simplified view** setting to retain the old layout
- Added a Cerulean Skyport Location Dashboard
- Updated HUD styling for Cerulean Skyport, Floating Islands, Valour Rift, Mousoleum, Claw Shot City, and Windmill
- Updated the Valour Rift simulator for the Hailstone Singularity Base

### Better Journal and Inventory

- Better Journal: Expanded entry styling, icons, history, and loot-list support; fixed reprocessing and style edge cases
- Better Inventory: Reworked crafting recipes with clearer sorting, search by every produced item, and grouped multi-step crafting chains
- Better Item View: Convertible-item contents now show their potential rewards

### Other Improvements

- Native Dark Mode: Expanded coverage across nearly every module, including maps, Marketplace, tournaments, shops, inbox, journal themes, and more
- Better Tournaments: Improved reliability and formatting across the tournament HUD, pages, scoreboards, and localized times
- Rank-Up Forecaster: Tracks turns locally to reduce server interaction
- Game data: Checks file versions before downloading, refreshes data in the background, and keeps cached unversioned data between update checks for faster, more current data without interrupting play
- Performance and memory: Lifecycle cleanup prevents inactive observers and outdated page decorations from continuing to run; local Rank-Up Forecaster turn tracking also makes fewer server requests
- Better UI: Tournament trophies and badges on hunter profiles are now clickable to view the item
- User Highlighting: Profiles of hunters banned from the community MouseHunt Discord server now show a warning (these are Discord-only bans from the community-run server, not in-game bans)
- Gifts in Inbox: Viewing the gift links tab now marks gifts as seen and clears the unread counter
- Settings: Added a loading indicator, corrected some default-setting mismatches, and fixed search matches highlighting the section menu
- Feature Flags: Added a `?flag=<flag>` URL parameter to temporarily enable feature flags for a single page load, and a `load-<module-id>` flag to temporarily load a module without enabling it
- Improved recovery from database and update errors, with graceful fallbacks and clearer error messages
- Fixed Hide Daily Draw hiding gift messages, stale hover cards after navigation, Trap Selector skin refreshes, stale Marketplace decorations, and the Floating Islands full-width airship setting
- Minor style tweaks and reliability improvements across the extension

## Version 0.98.3

- Fix Better Marketplace: Show Markethunt price history chart when viewing an item defaulting to enabled

## Version 0.98.2

- Better Journal: Added loot list and date styling support for the new Cerulean Skyport journal entries
- Redesigned the extension popup and made its settings button reuse an open MouseHunt tab
- Extension and userscript builds are no longer minified

## Version 0.98.1

- Better UI: Updated Inbox tab order
- Better Maps: Updated map sorting groups for Cerulean Skyport and Corsair maps
- Journal Progress Log Tracker: Progress logs are now tracked when on pages beyond the first page
- Gifts in Inbox: Gift links more than five days old no longer count toward the tab's unread badge
- Minor style tweaks

## Version 0.98.0

### New Features

- Added **Gifts in Inbox** for collecting recent gift links from a dedicated inbox tab
- Added **Journal Progress Log Tracker** for saving your progress logs and showing
  when the next one is due

### New Default Modules and Settings

- Redesigned the settings screen with a category sidebar, better search behavior,
  hash linking, and a dedicated **Location HUDs** section
- Enabled several modules by default: **Big Timer**, **Delayed Menus**,
  **Delayed Tooltips**, **Real Base Stats**, **Replace Favicon**,
  **Shield Goes to Camp**, and **Show Auras**
- Enabled several settings by default: **Better Journal** "Loot as list" and
  "Loot icons", **Better Tournaments** "Show localized times inline", and the
  **Blueprint** camp background
- Added the new **Base Item Counters** module and enabled it by default to
  show toothlet and printing paper counts for supported bases
- Promoted several beta options to normal settings, including
  **Better Marketplace** quick sell and price charts, **Better Journal** full
  mice images without borders, **Better Gifts** gift button opens selector,
  **Better UI** square profile pics, and **Real Base Stats**
- Added an **Update Game Data** link in Advanced settings and improved preview
  swatches for the custom background, camp background, horn, shield, and HUD
  pickers

### New Beta Features

- Added the first beta version of **Rank-Up Forecaster** with wisdom history,
  ETA forecasting, charts, and legacy userscript data import
- Added the **Floating Islands Airship Randomizer** beta feature

### Better Marketplace

- Added value browsing tools, skin filtering, quick pricing links, quick
  quantity buttons, last-viewed highlighting, and richer order details
- Added interactive Markethunt-powered price history charts and improved buy/sell
  reliability and selector behavior

### Better Journal

- Expanded loot list support and item linking across more entry types, including
  refractor base, dirigible travel, crafting, and hammer entries
- Improved collapsible travel and sent-gift entries, loot display, and support
  when viewing another hunter's profile

### Better Maps

- Improved Sorted tab loading, cached attraction-rate handling, location-based
  grouping, and map goal refresh behavior
- Updated the mouse popup, bundled map sorting data into the extension, and added
  Corsair Chaser support

### Better Inventory

- Reworked trap sorting with clearer indicators and new **LE/Non-LE** and
  **Special/Normal** filters

### Better Quests

- M400 assignment objective mice now link to hover cards and open the mouse view
  on click

### Better UI

- Refreshed inbox styles, added the **Gift Links** inbox tab integration, and
  grouped scoreboard search results into sections

### Location HUDs

- Floating Islands and Cerulean Skyport got better airship workshop controls,
  previews, and randomization tools
- Fort Rox gained per-phase hunt counts, clickable bait cheeses, and style
  updates
- Fixed the Table of Contents encyclopedia gold foil styling

### Location Dashboard

- Added **Conclusion Cliffs** and improved dashboard refresh and cached quest-data
  reliability

### Paste Hunter ID

- Added support for full `profile.php?snuid=` links

### Gifts in Inbox

- Claimed gifts stay clickable, and failed claims can now be marked as claimed

### Better Shops

- Fixed the quantity-buttons setting ID and migrated the old setting

### Image Upscaling & Transparency

- Fixed images not being re-upscaled after the game rerenders them

### General Improvements

- Added the **Hide Trap Selector Tooltips** option for mobile-friendly trap
  selector browsing
- Item dialogs now update the page URL while open so item links are easier to
  copy and share
- Bundled more icons, images, map sorting data, and Ultimate Checkmark category
  data into the extension for faster and more reliable loading
- Improved number formatting and shared utility handling across the extension
- Removed the onboarding tour step that pointed to the preferences page
- Added a userscript size check, switched the userscript release to a small
  loader, and published releases to npm

## Version 0.97.1

- Fixed 'Show Adventure Book' menu item not opening adventure book
- Updated some styles for Ronza

## Version 0.97.0

- Added "HUD: Show random max title text" beta feature that cycles through a variety of fun and silly custom max title texts
- Added "HUD: Show custom max title text" beta feature that allows you to set your own custom max title text
- Added "HUD: Show progress bar at max title" beta feature that keeps the progress bar visible at max title instead of replacing it with the max title text
- Added `fake-fabled` feature flag that enables the Fabled HUD beta features and replaces the progress bar with max title text for all ranks
- Better Travel: Added "Explore Map" beta feature that hides location markers and travel details, and resets certain areas to the base map until you hover over them
- Better Maps: Added Folklore Forest Grand Tour and Folklore Forest Finale sorting data
- Ultimate Checkmark: Added Folklore Forest Grand Tour Treasure Chest, Folklore Forest Finale Treasure Chest, their rare variants, Folklore Motif-Index: Hydro, Law, and Tactical codices, and several portal and Folklore Forest collectible items
- Location HUDs - Conclusion Cliffs: Updated styles
- Location HUDs - Floating Islands: Updated styles and fixed boss countdown retry timing
- Location HUDs - Fort Rox: Updated styles and fixed upgrade and wall HP display edge cases
- Location HUDs - Iceberg: Updated styles and fixed distance display and drill help tooltip positioning
- Location HUDs: Updated Draconic Depths, Folklore Forest, Rift Furoma, Desert Warpath, and Location Dashboard styles and edge cases
- Settings: Improved settings import, export, formatting, and invalid JSON handling
- Custom CSS: Updated saved styles to refresh when settings change
- Custom Background, Custom Camp Background, Custom Horn, Custom HUD, and Custom Shield: Fixed duplicated event listeners, stale classes, and preview behavior
- Rank-Up Forecaster: Improved import/export error handling and refresh behavior
- Journal Privacy: Fixed toggle behavior and cleanup
- Improved performance, memory usage, and reliability across various modules and utilities
- Updated CI workflow dependencies and publishing workflow behavior
- Miscellaneous UI improvements and bug fixes across various modules

## Version 0.96.2

- Updated Dark Mode styles
- Updated Better Journal list to support Lunar New Year entries
- Fixed broken image

## Version 0.96.1

- Fixed mice page image option not showing under Dark Mode

## Version 0.96.0

- Added Rift Hailstone Singularity Base to Prestige Base Stats so it shows the correct stats in the base selector
- Added 'Show Adventure Book' feature to add an Adventure Book link to the Kingdom menu
- Added an option to disable Dark Mode mice page image changes
- Miscellaneous bug fixes and style updates

## Version 0.95.0

- Miscellaneous bug fixes, performance improvements, and style updates

## Version 0.94.0

- Better Journal: Fixed issues with some entries not correctly linking items
- Better Journal: Updated styles
- Better Maps: Added 'Show map join & catch dates' option from beta/experimental features
- Better Maps: Added Maptain & Duster info display to completed maps
- Better Maps: Updated map catch dates to only show on own maps or maps you have been on
- Better Maps: Updated styles
- Better Mice: Updated hover mouse functionality to work with CRE list
- Better Travel: Added Draconic Depths, Afterword Acres, and Epilogue Falls to Travel Reminders
- Better UI: Added 'Add background gradient to your trap' setting from beta/experimental features
- Dark Mode: Updated styles
- Location Dashboard: Added Afterword Acres and Epilogue Falls to dashboard
- Location HUDs - Bristle Woods Rift: Updated styles
- Location HUDs - Burroughs Rift: Updated styles
- Location HUDs - Conclusion Cliffs: Added location
- Location HUDs - Draconic Depths: Updated styles
- Location HUDs - Epilogue Falls: Enhanced UI and updated styles
- Location HUDs - Event Locations: Updated styles
- Location HUDs - Valour Rift: Updated styles
- Location HUDs - Zokor: Updated styles
- Miscellaneous bug fixes and performance improvements

## Version 0.93.3

- Added more error checking, fallbacks, and minor improvements

## Version 0.93.2

- Minor updates, adjustments, and style improvements

## Version 0.93.1

- Minor updates, adjustments, and style improvements
- Miscellaneous bug fixes and performance improvements

## Version 0.93.0

- Better UI: Updated styles
- Better Journal: Updated styles
- Better Maps: Updated styles
- Dark Mode: Updated styles
- Hover Profiles: Improved performance and reliability of profile popups across the site
- Quick Send Supplies: Improved hover interaction and item sending experience
- Miscellaneous bug fixes and performance improvements

## Version 0.92.0

- Better UI: Updated styles
- Better Maps: Fixed map enhancements not applying on first open
- Better Maps: Updated styles
- Better Travel: Updated styles
- Custom Camp Background: Added 'Blueprint' background option
- Custom Horn: Fixed horn not using event horn when set to Default
- Dark Mode: Updated styles
- Location Catch Stats: Added 'Color rows based on crown' option
- Location HUDs - Event Locations: Updated Halloween HUD styles
- Miscellaneous bug fixes and performance improvements

## Version 0.91.3

- Fixed map UI not updating when first opening or joining

## Version 0.91.2

- Updated Halloween Location HUD styles
- Fixed map not showing reward dialog when 'Default to Sorted Tab' setting is enabled

## Version 0.91.1

- Fixed Highlight Special Effects in Trap Selector not applying
- Updated Better Journal styles

## Version 0.91.0

- Added search box to settings page
- Updated Halloween Location HUD styles
- Updated Halloween Better Journal replacements and styles
- Fixed Custom Shield not using event shield when set to Default
- Fixed Custom Background not using event background when set to Default
- Miscellaneous bug fixes and performance improvements

## Version 0.90.0

- Better Journal: Updated list and replacement features to be more consistent and reliable
- Better Journal: Updated styles
- Quick Send Supplies: Updated to be more robust and reliable
- Miscellaneous bug fixes and performance improvements

## Version 0.89.1

- Update Folklore Forest styles
- Fix Folklore Forest toggle inventory not saving correctly

## Version 0.89.0

- Added 'Inventory - Open Buttons' feature with settings to enable 'One', 'All', 'All but One', and 'Only Open Extras' buttons
- Better Shops: Fixed buttons not updating when purchasing items
- Location HUDs: Increased hover-able area for quick craft buttons
- Show Auras: Updated display to show hours and minutes when less than 1 day remains
- Show Auras: Updated option names for clarity
- Removed 'Inventory - Only Open Extras' (now part of 'Inventory - Open Buttons')
- Removed 'Inventory - Open All but One' (now part of 'Inventory - Open Buttons')
- Removed 'Inventory - Open All' (now part of 'Inventory - Open Buttons')

## Version 0.88.1

- Fixed Image Upscaling & Transparency not correctly stripping `?cv=` and `?asset_cache_version=` query parameters from URLs

## Version 0.88.0

- Added close button to power type warning in Folklore Forest Location HUDs
- Added 'Daily Draw: Reverse Order' beta feature
- Updated Dark Mode styles
- Minor style updates
- Miscellaneous bug fixes and performance improvements

## Version 0.87.2

- Updated Better Journal styles

## Version 0.87.1

- Fixed Catch Rate Estimator & Minlucks not showing correct minluck values for new mice
- Fixed Epilogue Falls Location HUD not applying styles correctly
- Updated Better Journal styles

## Version 0.87.0

- Added Afterword Acres Location HUD module
- Added Epilogue Falls Location HUD module
- Updated data for new areas

## Version 0.86.1

- Updated data for new areas

## Version 0.86.0

- Better Journal: Updated styles
- Better Marketplace: Added 'Quick Sell' beta feature
- Better Maps: Added 'Catch Dates' beta feature
- Better Maps: Added 'Draggable Highlight' beta feature
- Location HUDs: Table of Contents: Added Rainbow Quill support to simulator
- Location HUDs: Table of Contents: Added random Scrambles quote to blank page when starting writing
- Location HUDs: Table of Contents: Updated styles
- Show Auras: Updated styles
- Settings: Updated all settings icons for consistency
- Settings: Updated settings page styles
- Removed 'Settings: Column' beta/experimental feature
- Removed 'Troll Mode' beta/experimental feature
- Removed 'Prologue Pond: Normal boat color' Location HUD option
- Deprecated 'Dark Mode Updates & Tweaks (MHCT/Dark Mode Extension)' module. If you have it enabled, it will continue to work, otherwise it won't be shown in the settings page
- Added `show-deprecated-modules` feature flag to override the hiding of deprecated modules in the settings page

## Version 0.85.4

- Added expected number of processors to simulation when Thousand Draft Derby is equipped
- Fixed not being able to cancel writing in Table of Contents
- Updated Full mice images in journal to not use the cropped square image

## Version 0.85.3

- Fixed not being able to cancel writing in Table of Contents

## Version 0.85.2

- Fixed issue with data not being cached after fetching

## Version 0.85.1

- Location HUDs: Fixed 'Add toggle button to top menu' setting not working
- Miscellaneous bug fixes and cleanup

## Version 0.85.0

- Better UI: Added setting to disable styles
- Better UI: Added 'Random' button to skin browser
- Better UI: Updated styles
- Better Inventory: The trap sort and filter controls now match the game's native filter pills, show how many items match the current filters, and have a Reset link; the Special filter now includes items that have a special effect in any location, not just your current one
- Better Items: Improved performance of hover item views, added support for more journal entry types
- Better Journal: Added Highlight rare mice feature, currently only highlights Black Widow
- Better Journal: Improved Journal History performance
- Better Journal: Improved Journal Loot List parsing and added more supported entries
- Better Journal: Updated setting names and order
- Better Journal: Updated styles
- Better Mice: Improved performance of hover mouse views, added support for more journal entry types
- Location HUDs - Foreword Farm: Added "x3" plant button, updated styles
- Location HUDs - Table of Contents: Updated sim to scroll to expected volume, updated styles
- Image Upscaling & Transparency: Performance improvements
- Miscellaneous bug fixes and performance improvements

## Version 0.84.0

- Added Highlight Rare Mice experiment/beta feature
- Added Full Mice Images No Border experiment/beta feature
- Better Item View: Fixed item quantity buttons not correctly parsing numbers with commas
- Better Journal: Updated styles
- Better Maps: Updated styles
- Better Mice: Fixed duplicated favorites in King’s Crown export via copy
- Better UI: Updated styles
- Better UI: Improved horn hover animation and glint loop timing
- Catch Rate Estimate: Fixed logic to correctly apply Dragon’s Might aura and dragonbane charms, not just one
- Location HUDs – Foreword Farm: Updated styles
- Native Dark Mode: Updated styles

## Version 0.83.2

- Updated Catch Rate Estimator calculations to account for Dragon's Might aura
- Reverted Favorite Setups location highlighting to be not be limited unless the 'favorite-setups-limit-location-favorites' flag is set
- Fixed 'Trap Gradient Background' beta feature not correctly applying
- Fixed issue with some mice not showing AR rates on maps when one is an event location

## Version 0.83.1

- Fixed issue with update erroring out
- Added setting to disable Favorite setups generated names

## Version 0.83.0

### Better UI

- Updated skin previews in the trap selector to always use the currently equipped base (previously a beta feature)

### Better Journal

- Added 'Show Full Mice Images in Journal' option (previously a beta feature)

### Better Maps

- Updated styles

### Better Mice

- Added ability to use Cmd/Ctrl+C on King's Crowns pages to copy mouse crown data in Crown Tracker Spreadsheet format

### Better Travel

- Added toggle to sort locations by name in the Travel Window

### Data Exporters

- Added 'Mouse Stats by Crowns' exporter to export your crown data to the Crown Tracker Spreadsheet

### Experiments / Beta Features

- Added 'Memory Matching Game' experiment – find it in the 'Camp' menu dropdown once enabled
- Removed 'Better Journal List: Link all items' experiment – now integrated into Better Journal
- Removed 'Full Mice Images in Journal' experiment – now a regular Better Journal option
- Removed 'Prestige Base in Skin Previews' experiment – now a core Better UI feature with full base support

### Favorite Setups

- Added ability to drag and drop setups to reorder them
- Updated setup name generation to create names automatically based on selected components
- Updated highlighted setups (that match the current location) to be limited 3 for clarity
- Updated sidebar placement to consistently show in the same location
- Updated styles

### Fixes

- Fixed issue where the Minotaur's horn was incorrectly visible in all Zokor districts

### Location Dashboard

- Added Draconic Depths dashboard
- Fixed Floating Islands dashboard occasionally showing the wrong loot type
- Fixed Seasonal Garden showing 0% Amp when entering Zugzwang Tower
- Fixed dashboard data display for your current location

### Location HUD: Labyrinth

- Fixed suggested door functionality suggesting doors that do not match the clue type

### Location HUD: Seasonal Garden

- Fixed tooltip display issues
- Updated styles

### Location HUD: Zokor

- Added Memory Matching minigame to the Zokor HUD
- Updated HUD to show current stealth after boss defeat instead of 'Leader Beaten'
- Updated styles

### Location HUD: Zugzwang Tower

- Updated styles

### Location HUD: Folklore Forest Region

- Fixed double-crafting bug for some ME items when using the quick-craft button

### Ultimate Checkmark

- Added new Draconic Depths items to the required item list

### Other

- Improved data caching and expiration handling
- Fixed issue where some data was cached indefinitely
- Minor performance improvements

## Version 0.82.3

- Updated Better Maps styles

## Version 0.82.2

- Fixed MHCT links not opening in new tab

## Version 0.82.1

- Fixed 'Full Mice Images in Journal' beta feature not working correctly if Better Journal features were not enabled
- Updated miscellaneous styles

## Version 0.82.0

- Better Inventory: Fixed 'Larry hasn't heard of this item' message when clicking on crafting recipes
- Better Journal: Updated styles
- Better Maps: Fixed issues with traveling from MHCT list on scavenger maps
- Better Maps: Updated styles
- Better Mice: Adjusted power type image sizing in mouse view for better layout
- Better Travel: Updated styles
- Better UI: Updated styles
- Experiments: Added 'Full Mice Images in Journal' beta feature
- Location Catch Stats: Updated uncaught mice images to be grayscale
- Location Catch Stats: Updated styles
- Taller Windows: Fixed max height for scavenger sorted pages

## Version 0.81.8

- Better Inventory: Fixed 'Larry hasn't heard of this item' message when clicking on crafting recipes
- Better Journal: Updated styles
- Better Maps: Fixed issues with traveling from MHCT list on scavenger maps
- Better Maps: Updated styles
- Better Mice: Adjusted power type image sizing in mouse view for better layout
- Better Travel: Updated styles
- Better UI: Added banished user visual indicator on friend list
- Better UI: Updated styles
- Experiments: Added 'Full Mice Images in Journal' beta feature
- Location Catch Stats: Updated uncaught mice images to be grayscale
- Location Catch Stats: Updated styles
- Taller Windows: Fixed max height for scavenger sorted pages

## Version 0.81.7

- Better Shops: Updated styles for Big Jaq
- Show Auras: Updated styles

## Version 0.81.6

- Updated Better Journal with Printing Press styles
- Updated Better UI styles

## Version 0.81.5

- Fixed Better Maps 'Show map solver links' option not working correctly

## Version 0.81.4

- Better Shops: Updated styles for Big Jaq
- Better Mice: Updated Mice submenu 'Your Stats' to be 'Your Stats (Groups)' and 'Your Stats (Locations)'
- Location HUDs: Draconic Depths: Fixed issue with 'Keep' cart items being shown as Embers
- Minor performance improvements

## Version 0.81.3

- Better UI: Updated Big Jaq styles

## Version 0.81.2

- Updated data files & force cache refresh

## Version 0.81.1

- Better Maps: Added 'Show map solver links' option
- Better Maps: Added area highlighting to Warpath maps
- Better Mice: Updated styles
- Better Journal: Updated styles
- Location HUDs: Fiery Warpath: Added reminders when trap power type does not match charm
- Removed 'Proxy Facebook images' experimental feature

## Version 0.81.0

- Better Inventory: Added Trap Sorting option under Experimental Settings
- Better Journal: Updated text replacements and styles
- Better Maps: Added ability to pin environments in the Scroll Shop
- Better Maps: Added links to MHCT and Tsitu's map solvers in the footer
- Better Maps: Added toggle buttons to completed Maps Goals sections, Ctrl/Cmd-click to toggle all
- Better Maps: Added quantity and chance percent to items in the Preview
- Better Maps: Fixed fallback to Relic Hunter hints when API does not return location
- Better Maps: Fixed issue with hunters who have left the map not being able to be invited again
- Better Maps: Fixed sidebar toggle functionality not working correctly sometimes
- Better Maps: Updated display of chest and aura icons, moved them to near the map name
- Better Mice: Updated King's Crowns caching
- Better Mice: Updated styles
- Better Travel: Removed 'Show friend and hunter counts on map' option
- Better UI: Added Egg Master icon display to profile pages
- Custom Shield: Added 17th Birthday shield
- Dark Mode: Updated styles
- Fixes: Updated Passing Parcel fixes to be more performant
- Fixes: Updated Burroughs Rift Location cheese quantities to be more performant and fix issues with cheese quantities not showing correctly
- Journal Changer: Add Draconic Depths to the environment list
- Location HUDs: Burroughs Rift: Updated styles
- Location HUDs: Toxic Spill: Updated styles
- Quick Send Supplies: Fixed issues where multiple popups would show and not correctly close
- Ultimate Checkmark: Added Relic Hunter chests
- Miscellaneous performance improvements and bug fixes

## Version 0.80.2

- Fixed Location Catch Stats not correctly parsing numbers with commas

## Version 0.80.1

- Reverted Catch Rate Estimator & Minlucks color to previous behavior

## Version 0.80.0

- Added 'Highlight Special Effects in Trap Selector' feature (moved from experimental)
- Added 'Real Base Stats' experimental feature to display correct stats (using toothlet or paper) for Denture and Printing bases
- Updated Draconic Depths Location HUD to include a new quick max reinforce button
- Updated Better Journal default enabled settings
- Updated Better Journal loot colors to include Mythical Dragon Heart
- Updated Better Maps full-width widths
- Updated Catch Rate Estimator & Minlucks to highlight higher than 85% catch rate in green
- Updated extension to always add `mhutils` to the window object, not just when the Debug module is enabled
- Updated extension to fire `mh-improved-loaded` event on the document when the extension is loaded
- Fixed issue with King's Crown data caching
- Fixed trailing comma on items in Better Journal lists
- Fixed quick bait buttons showing incorrect quantity for ME cheeses
- Fixed Location HUD inventory toggles requiring two clicks for the first toggle
- Fixed the 'Prestige Base in skin previews' not correctly working
- Fixed wooden base alignment in skin previews

## Version 0.79.5

- Fixed Better UI trap image alignment
- Updated upscaled images

## Version 0.79.4

- Fixed Better Journal list issue with SEH journal entries

## Version 0.79.3

- Fixed quantity buttons not correctly parsing numbers with commas

## Version 0.79.2

- Fixed progress log unique count only applying to first environment

## Version 0.79.1

- Updated Better Journal: Zokor stealth entry styles

## Version 0.79.0

- Fixed Better Maps: invited hunters number display
- Updated Better Items: 'Max' button to only go up to 200
- Updated Location HUDs - Events: Birthday event styles

## Version 0.78.0

- Better Journal: Updated styles
- Better UI: Added ability to unfavorite completed adventures, updated styles
- Better Travel: Added 'Show friend and hunter counts on map' option
- Updated Location HUD: Draconic Depths styles
- Miscellaneous bug fixes and improvements

## Version 0.77.1

- Updated Event Locations HUD: Set Lunar New Year as occurring in January
- Updated Location HUD: Draconic Depths styles

## Version 0.77.0

- Better Gifts: Updated styles
- Better Journal: Fixed issues with Relic Hunter, updated loot list parsing, updated styles
- Catch Rate Estimator: Added better failure state and loading state styles.
- Better Marketplace: Fixed parsing of quantities, updated styles
- Better Tournaments: Updated styles
- Better UI: Updated styles
- Custom Shield: Fixed shield alignment issues in the HUD.
- Updated Location HUD: Bountiful Beanstalk styles

## Version 0.76.1

- Fixed event locations being duplicated in Travel dropdown

## Version 0.76.0

- Added Golem Loot to Better Journal Loot List
- Fixed Better Send Supplies not showing success or failure messages
- Updated Better Marketplace styles
- Updated Great Winter Hunt styles

## Version 0.75.1

- Fixed Senty debug artifacts
- Minor bug fixes and improvements

## Version 0.75.0

- Better Marketplace: Added text field to category views to filter items shown
- Better Marketplace: Added exact percentage change text to trend icons
- Better Marketplace: Added 'Relist' button to cancelled listings

## Version 0.74.0

- Updated Great Winter Hunt styles
- Updated Better Journal styles
- Miscellaneous bug fixes

## Version 0.73.0

- Updated Better UI styles
- Updated Better Journal for GWH
- Updated GWH styles
- Fixed title percent breaking in HUD after hover

## Version 0.72.0

- Updated Better Inventory styles
- Updated Better Items styles
- Updated Better Journal styles
- Updated Better Maps styles
- Updated Better UI styles
- Updated School of Sorcery Location HUD styles
- Updated Dark Mode styles
- Added sticky functionality & close button to Quick Send Supplies
- Fixed Quick Send Supplies closing too quickly
- Updated settings export to encode Custom Styles for better compatibility

## Version 0.71.11

- Added more data caching
- Updated Better UI styles
- Updated Better Journal styles
- Updated Better Items styles
- Updated Location HUD: Event Locations styles
- Updated Location HUD: Living Garden Region styles
- Miscellaneous bug fixes and optimizations

## Version 0.71.10

- Fixed Location Dashboard data being deleted on update
- Updated Better UI styles
- Updated Better Journal styles
- Updated Catch Rate Estimator styles
- Updated Show Auras styles

## Version 0.71.9

- Added Facebook image proxy experiment
- Updated Better Maps styles
- Updated UI styles
- Updated upscaled mice images

## Version 0.71.8

- Fixed Hover Profile flickering and disappearing
- Updated Better Journal styles
- Updated Better Maps styles
- Updated Dark Mode styles

## Version 0.71.7

- Fixed Catch Rate Estimator not updating when refreshing

## Version 0.71.6

- Added caching to Catch Rate Estimator & Minlucks data fetching
- Updated dark mode styles

## Version 0.71.5

- Re-added headers to remote requests (may re-break remote requests)

## Version 0.71.4

- Fixed remote requests failing

## Version 0.71.3

- Fixed width of journal entries

## Version 0.71.2

- Added support for new journal date & environment markup

## Version 0.71.1

- Updated Dark Mode styles
- Updated Better Journal styles
- Updated Better Inventory styles
- Updated Better Marketplace styles
- Added skin preview link to Better Inventory
- Added Hunter's Horn to Keyboard Shortcuts list

## Version 0.71.0

- Added 'X-Requested-By' header to requests to MouseHunt servers
- Added 'Spring Bricks' as an option for Custom Background, Custom Camp Background, and Custom HUD Background
- Added new Custom Shield options
  - Drawing
  - Droid
  - Leprechaun
  - Moustachio
  - Mythweaver
  - Romeo
  - Simple Golden
  - Starry
- Fixed Wisdom in Stat Bar not using cached data
- Removed Better UI Daily Draw page form submission changes
- Updated Better Maps Relic Hunter travel button not working immediately after location changes
- Updated Better Maps Styles
- Updated Dark Mode Styles
- Updated Favorite setups to query mobile favorites less often
- Updated Halloween Location HUD styles of upcoming Auto-brew dialog

## Version 0.70.0

- Added 'disable-requests' flag to disable requests to MouseHunt servers
- Added 'Gift button opens gift selector' experimental feature
- Fixed Better Maps Sorted tab and other functionality not working
- Fixed Spooky Shuffle images not showing for revealed cards
- Removed 'Return Raffles' experimental feature
- Updated Better Maps Community Map information to only hide old & inactive community maps
- Updated Dark Mode styles
- Updated FLTR Helper to simplify the sending process by switching from checkboxes to individual send buttons
- Updated Location Dashboard refresh window to be manually triggered for each location
- Updated miscellaneous styles
- Miscellaneous bug fixes and optimizations

## Version 0.69.1

- Fixed error in Better Maps sidebar that was causing an infinite loop
- Reverted Catch Rate Estimator & Minlucks data refreshing to previous behavior, re-added the 'catch-rate-estimate-more-refresh' flag to enable behavior

## Version 0.69.0

- Updated data and cache storage to be more organized
- Optimized performance
- Fixed miscellaneous bugs

### Better Gifts

- Added close button to gift confirmation popup

### Better Inventory

- Fixed item views showing when interacting with items
- Fixed conflict with Qol userscript lock buttons

### Better Journal

- Added support for formatted quantity X item style journal entries as loot list
- Updated styles and text replacements for some journal entries

### Better King's Reward

- Optimized performance
- Fixed error being thrown in rare cases

### Better Maps

- Fixed sidebar list trying to load when sidebar is hidden

### Better UI

- Updated styles

### Catch Rate Estimator & Minlucks

- Added 'Show catch rate indicator above trap view' option

### Custom Background

- Fixed custom background not being applied during events

### Custom Horn

- Fixed custom horn not being applied during events

### Custom Shield

- Fixed custom shield not being applied during events

### Favorite Setups

- Updated equipping to disarm bait/charm if setup is saved without them

### Location HUDs: Bountiful Beanstalk

- Added 'Bountiful Beanstalk: Show quick Auto-Harp toggle' option
- Updated styles

### Location HUDs: Draconic Depths

- Updated styles

### Location HUDs: School Of Sorcery

- Updated styles

### Location HUDs: Event Locations

- Updated Halloween HUD styles
- Added Spooky Shuffle tracker

### Native Dark Mode

- Updated styles

## Version 0.68.4

- Fixed travel fallback throwing an error
- Fixed some mice silhouettes images being replaced with non-silhouettes
- Updated map sidebar title formatting and display to be more readable
- Updated Bountiful Beanstalk Location HUD styles
- Updated Draconic Depths Location HUD styles
- Updated School of Sorcery Location HUD styles
- Updated Dark Mode styles
- Updated miscellaneous colors to be accessible

## Version 0.68.3

- Fixed travel not correctly working and add fallback for when travel fails
- Fixed Hunter title being clipped in stats bar

## Version 0.68.2

- Fixed upscaled mice CSS not being loaded
- Fixed Show Available Mice in Sidebar making requests if the setting was never toggled once

## Version 0.68.1

- Fixed Show Auras breaking with new aura
- Fixed travel window reload on travel

## Version 0.68.0

### Better Inventory

- Added ability to click on items in inventory to see item view for all items. Holding shift will open for crafting table ingredients

### Better Items

- Updated item view popup for Airship parts to show airship silhouette and format image correctly
- Added details for what map a scroll is opened to along with links to MHCT mapper
- Updated long descriptions for some items to remove unnecessary information
- Updated styles

### Better Maps

- Added highlighting to Floating Islands Sky Map when a paragon is on the map
- Fixed issues with "Show map goals in sidebar" not correctly refreshing
- Updated styles

### Better Marketplace

- Fixed conflict with Marketplace UI Tweaks userscript and ability to click on a quantity to fill input field
- Updated styles

### Better Mice

- Fixed sorting on mouse stats page conflicting with Native Dark Mode

### Better UI

- Added ability to toggle locations on Camp page friends list
- Fixed issues with Friends page not loading past the first page sometimes
- Updated styles

### Custom Horn

- Added better preview functionality

### Custom Shield

- Added better preview functionality
- Added Glazy shield

### Error Reporting

- Fixed debug information not being sent

### Experiments

- Added 'Add background gradient to trap' experiment to apply a gradient background to the trap view
- Added 'Use Prestige Base in skin previews' experiment to use Prestige Base in skin previews

### Hide Daily Draw

- Fixed issue with requests failing

### Image Upscaling & Transparency

- Mice images are now upscaled to higher quality
- Added more images to be replaced

### Location Catch Stats

- Updated styles

### Location HUD: Floating Islands

- Updated styles
- Made draggable airship return to center when on the launch pad

### Location HUD: School of Sorcery

- Added power type warning for Final Exam
- Updated styles

### Location HUD: Folklore Forest

- Fixed sticky inventory toggle not correctly saving
- Fixed visibility toggles showing items that are not unlocked

### Native Dark Mode

- Updated many styles

### Show Auras

- Fixed issue with auras not showing correctly

## Version 0.67.4

- Updated Dark Mode styles

## Version 0.67.3

- Fixed Catch Rate Estimator not showing Ultimate Charm coloring

## Version 0.67.2

- Updated Dark Mode styles

## Version 0.67.1

- Updated Better Maps styles
- Updated Dark Mode styles

## Version 0.67.0

- Moved "Native Dark Mode" to normal feature and renamed to "Dark Mode"
- Updated Dark Mode styles
- Updated Better UI styles

## Version 0.66.0

- Fixed Native Dark Mode mice images
- Updated Better Mice styles
- Updated Better UI styles
- Updated Draconic Depths Location HUD styles
- Updated Native Dark Mode styles
- Updated Image Upscaling & Transparency styles

## Version 0.65.2

- Fixed Hover Profiles not hiding

## Version 0.65.1

- Fixed Hover Profiles image size

## Version 0.65.0

- Added Draconic Depths Location HUD
- Added Draconic Depths Maps to sorted maps
- Updated Upscaled Images
- Fixed attraction rates not showing for newer mice

## Version 0.64.2

- Fixed Hover Profiles performing too many requests

## Version 0.64.1

- Removed playing animation when hovering over Mythweaver journal images

## Version 0.64.0

- Added School of Sorcery location to Location Dashboard
- Better Journal - Journal Styles: When hovering over a journal entry with an animated image, the animation will now play
- Updated Better Journal styles
- Updated Better Maps styles
- Updated Better UI styles
- Updated Custom Shield matching timer styles
- Updated Native Dark Mode styles
- Updated School of Sorcery Location HUD styles

## Version 0.63.0

- Fixed time parsing logic for AM/PM in Show Auras
- Fixed Custom Shield not showing when using Legacy HUD
- Fixed Better Inventory showing extra item in Hunter's Hammer after switching tabs
- Fixed Better Inventory showing too large of item images in Crafting Table
- Fixed Wisdom in Stat Bar not working when using Legacy HUD
- Updated School of Sorcery Location HUD styles
- Updated Better Journal styles
- Updated Better Journal replacements

## Version 0.62.0

- Fixed Bountiful Beanstalk map categories
- Updated School of Sorcery Location HUD styles
- Updated Better Journal styles
- Updated Better Journal replacements

## Version 0.61.0

- Fixed Friends page erroring out
- Fixed Catch Rate Estimator calculations

## Version 0.60.1

- Fixed issue with Inventory Open All not correctly parsing item quantities

## Version 0.60.0

- Updated Queso Region Location HUD styles
- Updated School of Sorcery Location HUD styles
- Updated Better Journal styles
- Updated Better Journal replacements
- Updated Adblock styles
- Removed Draconic Depths worms from Ultimate Checkmark

## Version 0.59.0

- Removed update notifications
- Updated Queso Region Location HUD styles

## Version 0.58.0

- Fixed scavenger map MHCT drop rates link
- Updated Catch Rate Estimator & Minlucks calculations
- Updated Better Journal styles
- Updated Better Maps styles
- Updated Better UI styles
- Updated Bountiful Beanstalk Location HUDs styles
- Updated Valour Rift Location HUDs styles
- Updated Whisker Woods Rift Location HUDs styles

## Version 0.57.1

- Updated Catch Rate Estimator & Minlucks Dragonbane charm mice list

## Version 0.57.0

- Updated Ultimate Checkmark
- Updated Bountiful Beanstalk Location HUD

## Version 0.56.0

- Added 'School of Sorcery: Clean chalkboard' location HUD option
- Updated Better UI styles
- Updated School of Sorcery Location HUD styles

## Version 0.55.0

- Added Custom Camp Background feature
- Added notification banner above the journal when a new extension version is available
- Added readable location/group names to mice Data Exporters
- Fixed Catch Rate Estimator & Minlucks refreshing opening the TEM
- Fixed Favorite Setups random name button not working 100% of the time
- Fixed Legacy HUD showing error when not on a team
- Renamed 'Inventory - Only Open Multiple' to 'Inventory - Only Open Extras'
- Updated Better Items styles
- Updated Better Marketplace styles
- Updated Better Mice styles
- Updated Better Shops styles
- Updated Better UI styles
- Updated Catch Rate Estimator & Minlucks styles
- Updated Favorite Setups mobile favorites to allow saving
- Updated Native Dark Mode styles
- Updated School of Sorcery Location HUD styles
- Updated Square Profile Pics Experiment styles

## Version 0.54.4

- Updated Better UI styles
- Updated Better Travel styles
- Updated Better Shops styles
- Packaged external static.mouse.rip CSS files into the extension

## Version 0.54.3

- Fixed error with Location Catch Stats not being draggable
- Fixed error getting Fiery Warpath wave in Location Dashboard
- Fixed Catch Rate Estimator showing NaN for some mice
- Fixed bait not changing when clicking on Ronza miniview items
- Updated Catch Rate Estimator mice list

## Version 0.54.2

- Fixed Ronza Traveling Shoppe shop colors applying to King's Cart items

## Version 0.54.1

- Fixed missing gold costs in Better Shops

## Version 0.54.0

- Added onboarding & tutorial tips
- Added quantity buttons in item views for Better Items
- Added Ronza's Traveling Shoppe HUD tweaks to Location HUDs.
- Added confirmation if using userscript
- Fixed Better Journal breaking Unstable Charm text
- Updated Better Maps styles
- Updated Better Shops styles
- Updated Better UI styles

## Version 0.53.1

- Updated Sunken City Location HUD styles

## Version 0.53.0

- Added Adorned Empyrean Refractor Base, Royal Ruby Refractor Base, and Sorcerer's Sapphire Refractor Base to special effects highlighting
- Added Better Journal styles for Refactor base entries
- Added Better Journal replacements for Refractor base entries
- Added Better Journal loot list support for Refactor base entries
- Added 'Better Journal List: Link all items' experimental feature
- Updated Catch Rate Estimator styles
- Updated Better Shops styles
- Updated Better Maps styles
- Fixed location indicator for Empyrean Sky Palace maps when in Sky Palace
- Fixed Better Journal tags not showing correctly when Better Journal styles is disabled
- Fixed sticky trap math stats not correctly un-sticking after selecting a different stat
- Fixed Open all but One opening all items in some cases
- Fixed updates not refreshing data

## Version 0.52.2

- Fixed z-index issues with trap view

## Version 0.52.1

- Updated Sunken City Location HUD styles

## Version 0.52.0

- Added 'Add an indicator to items in the trap selector that have special effects' experimental feature
- Added Chrome Bits to Better Journal: Unique item colors
- Added highlighting to mobile Favorite Setups
- Fixed aura tooltip sizing in Better UI
- Fixed Better Tournaments not showing full tournament name before tournament starts
- Fixed issue with crafting popups not showing correctly
- Fixed long costs being unreadable in Better Shops
- Fixed mobile setups being duplicated in Favorite Setups
- Fixed Relic Hunter map indicator alignment and sizing in Better Travel
- Fixed sizing of Emotes
- Updated Mice Category styles in Better Mice
- Updated Better UI styles
- Updated Better Maps styles
- Updated Better Gifts styles
- Updated Better Journal styles
- Updated Better Tournaments styles
- Updated Better Send Supplies styles
- Updated Floating Islands Location HUD styles
- Updated Floating Islands Location HUD styles
- Updated Furoma Rift Location HUD styles

## Version 0.51.5

- Fixed debug logging not being added to the build
- Updated Floating Islands Location HUD styles
- Update notifications now will only show for major and minor updates

## Version 0.51.4

- Added 'safe-mode' query param to load default settings
- Added 'no-custom-styles' query param to load without styles
- Optimized module loading and settings page initialization
- Resets Floating Islands airship position on island retreat
- Fixed Unstable charm text not visible when Journal styles is enabled but not Journal text replacements

## Version 0.51.3

- Added 'Valour Rift: Mirror avatar (to face the other direction)' option to Location HUDs
- Improved behavior of Floating Islands draggable airship. Position is now saved (you can reset by clicking the island)
- Updated Dark Mode tweaks styles

## Version 0.51.2

- Fixed Sunken City charms not showing equipped status
- Added "Show number of misses" option to Location Catch Stats

## Version 0.51.1

- Added Royal Loot Crate and SUPER|brie+ Supply Pack to ignored MHCT items
- Added M400 to ignored MHCT mice
- Updated dark mode styles

## Version 0.51.0

### Better Gifts

- Fixed Better Gifts Taller Window heights applying without Taller Windows enabled

### Better Journal

- Fixed Journal tags showing when setting isn't enabled
- Added more replacements
- Updated styles

### Better Maps

- Fixed Bountiful Beanstalk Lavish subgroup not showing in sorted tab
- Added refresh button to invites list
- Fixed issue where map data cache was being cleared too often
- Fixed issue with sorted tab showing on completed maps
- Updated styles
- Added 'Show Community Maps information' option
- Fixed Relic Hunter location not showing for School of Sorcery

### Better Mice

- Fixed mice images in journal entries not showing mouse view popup
- Fixed issue with stat sorting buttons not showing on first click of the stats tab

### Better Tournaments

- Fixed alignment of upcoming tournament time display

### Catch Rate Estimator & Minlucks

- Fixed issue where negative catch rates were displayed

### Emotes

- Moved from experimental to stable
- Added new emotes

### Favorite Setups

- Added 'Include mobile setups' option
- Fixed issue with mobile setups being duplicated

### Location HUDs

- Added 'Add toggle button to top menu' option
- Added 'Bountiful Beanstalk: Mirror avatar (to face the other direction)' option
- Added 'Bountiful Beanstalk: Show Inventory box in one row' option
- Added 'Prologue Pond: Normal boat color' option
- Added 'Floating Islands: Make airship draggable' option
- Updated styles for Floating Islands and Moussu Picchu

### Native Dark Mode

- Updated styles

### Ultimate Checkmark

- Fixed uncollected codices not showing in grayscale

### Unique Loot Count

- Moved from beta to stable

### Other

- Updated various modules to use more consistent colors

## Version 0.50.4

- Fixed missing borders on mice category pages

## Version 0.50.3

- Fixed bug in Better Maps data interaction

## Version 0.50.2

- Fixed Better Journal list breaking Zokor entrance entry

## Version 0.50.1

- Fixed Ultimate Checkmark list

## Version 0.50.0

### Better Item View

- Updated styles

### Better Journal

- Added more custom entry styles
- Added more journal list support
- Updated styles

### Better Maps

- Updated styles

### Better Marketplace

- Updated styles

### Better Mice

- Updated styles

### Better Travel

- Fixed Relic Hunter display on map when in School of Sorcery

### Better UI

- Added ability to toggle trap math display for each stat
- Updated Daily Draw purchase to keep you on the same page
- Updated styles

### Catch Rate Estimator & Minlucks

- Updated loading styles

### Experiments - Emotes

- Added confused_cat, facepalm, jerrypog, kek, kekd, kekl, kekwait, mhwiki, notlikeduck, peepoheart, pikaoh, pog, redcard, rip, sadcat, thumbsupcar, tom, and ty emotes

### Image Upscaling & Transparency

- Added a check for '?no-image-upscaling' query parameter to temporarily disable

### Inventory Lock And Hide

- Fixed Lock/Unlock All buttons not updating item buttons

### Location HUD - Fort Rox

- Fixed Heart of the Meteor power not correctly displaying
- Added more visible Heart of the Meteor power display
- Updated styles

### Location HUD - Gnawnia Rift

- Updated styles

### Location HUD - Living Garden Region

- Updated styles

### Location HUD - Mountain

- Updated styles

### Location HUD - Queso Region

- Updated styles

### Location HUD - Sunken City

- Updated styles

### Lucky Golden Shield Duration & Reminder

- Fixed spacing

### Native Dark Mode

- Updated styles

## Version 0.49.11

- Updated Fiery Warpath Location HUD styles
- Added mice remaing in wave to the Fiery Warpath Location HUD commander bar
- Updated Better UI styles
- Updated Better Journal styles

## Version 0.49.10

- Updated Ultimate charm journal entry images
- Updated SSDB Toothlet Counter and Printing Press Paper Counter display in trap selector to match other quantity counters
- Updated Native Dark Mode trap selector styles
- Updated Fiery Warpath Location HUD styles
- Updated Better UI styles

## Version 0.49.9

- Updated King's Giveaway styles
- Fixed Better Shops quantity buttons not working on inventory limited items
- Fixed gold cost not showing for some 0 gold cost King's Cart items

## Version 0.49.8

- Fixed favorited locations not showing in Better Travel quick travel list
- Removed Acolyte Realm from Better Travel quick travel list

## Version 0.49.7

- Fixed SSDB Toothlet Counter and Printing Press Paper Counter adding quantity element twice

## Version 0.49.6

- Fixed Inventory Lock and Hide hiding entire categories when all items are hidden
- Fixed Inventory Lock and Hide not updating (X hidden) count
- Fixed SSDB Toothlet Counter not showing correct count
- Fixed Printing Press Paper Counter not showing correct count

## Version 0.49.5

- Fixed trap selector opening when clicking on a mouse in Catch Rate Estimator
- Updated Mousoleum Location HUD styles
- Update Fungal Cavern Location HUD styles
- Added Prize mouse highlighting to progress log
- Added Regal Codex pages to journal item colors

## Version 0.49.4

- Fixed Catch Rate Estimator not correctly calculating Fort Rox catch rates

## Version 0.49.3

- Updated Better UI styles

## Version 0.49.2

- Fixed display of humanized time

## Version 0.49.1

- Better Journal: Updated styles
- Better Maps: Fixed sorted map group name typo
- Better Maps: Updated styles
- Better Shops: Fixed a bug where some max quantity owned items were not being following the hide setting
- Better UI: Updated styles
- Location HUD: Muridae Market: Updated styles
- Lucky Golden Shield Duration & Reminder: Fixed issue with the reminder not abbreviating measurements

## Version 0.49.0

- Added King's Giveaway as Custom Background option
- Fixed background style conflicting with other styles
- Fixed Catch Rate Estimator not correctly calculating Zugzwang's Tower catch rates for Rooks
- Fixed Catch Rate Estimator not correctly checking wave number in Fiery Warpath
- Fixed Inventory Lock and Hide button layout
- Fixed Inventory Lock and Hide only showing buttons on first item
- Fixed King's Giveaway list not showing bullets for all items
- Fixed weird line break in Prize mouse catch entry
- Moved Clear Cached Data button in Advanced Settings
- Updated Better Inventory styles
- Updated Better Maps Styles
- Updated Better UI with King's Giveaway styles

## Version 0.48.1

- Catch Rate Estimator: Fixed issue calculating power bonus in Fiery Warpath

## Version 0.48.0

- Better Inventory: Updated message item indicator
- Better Journal: Updated King's Giveaway entry styles
- Better UI: Updated King's Giveaway styles
- Inventory Lock and Hide: Added Hide/Show All buttons
- Inventory Lock and Hide: Fixed issue with Lock/Unlock All buttons not working
- Inventory Lock and Hide: Updated styles
- Native Dark Mode: Updated styles
- Toxic Spill Location HUD: Added barrel fill percentage indicator
- Ultimate Checkmark: Added Regal Codex

## Version 0.47.2

- Fixed Reset Journal history link
- Added Reset Location Dashboard link
- Fixed error when navigating to Inventory pages
- Fixed issue with Open all & Open All but One buttons only opening the item view
- Updated Dark Mode styles

## Version 0.47.1

- Fixed Catch Rate Estimator breaking in Bristle Woods Rift
- Updated Bountiful Beanstalk Location HUD styles

## Version 0.47.0

- Updated Better Travel Reminders delay before automatically dismissing to 6 seconds
- Updated Better Travel Reminders to use a custom design to stand out slightly more
- Added a reminder to Zokor Location HUD if you have a Lantern Oil Charm or Super Lantern Oil Cbarm equipped
- Added the boss name to the Zokor Location HUD
- Fixed MHCT links in the Marketplace
- Updated Location HUDs to refresh when moving from Labyrinth to Zokor and vice versa
- Added Ultimate Umbra indication to Valour Rift Location Dashboard
- Updated styles for Better UI, Better Maps, Better Marketplace, Labyrinth Location HUD, and Zokor Location HUD

## Version 0.46.0

### Better Journal

- Minor style updates

### Better Send Supplies

- Minor style updates

### Better Shops

- Minor style updates

### Catch Rate Estimator & Minlucks

- Added support for special catch rate modifiers, such as Dragonbane Charms, different locations, and more

### Location Dashboards

- Updated text of Fiery Warpath and Fort Rox to support portals

### Location HUDs

- Updated Fiery Warpath styles
- Updated Harbour styles
- Updated Fort Rox styles
- Updated Moussu Picchstyles
- Updated Bristle Woods Rift styles

### Native Dark Mode

- Added styling for many pages and elements

### Other

- Optimized performance and memory usage of requests
- Removed 'Better Inventory: Add list of all items to top of inventory pages' experiment

## Version 0.45.3

- Added Medium Slayer to Ultimate Checkmark

## Version 0.45.2

- Fixed issue with Better Inventory experimental setting defaulting to enabled
- Added Native Dark Mode styles
- Fixed external styles loading
- Miscellaneous update fixes

## Version 0.45.1

- Fixed issue with settings not updating during migration

## Version 0.45.0

### New Features

- Added 'Inventory - Open All' feature module
- Moved Big Timer from experiments to main feature
- Moved Delayed Menus from experiments to main feature
- Moved Codex at Bottom from experiments to main feature
- Moved Replace Favicon from experiments to main feature
- Moved Shield Goes to Camp from experiments to main feature
- Moved Unique Loot Count from experiments to main feature
- Added 'Emotes in Corkboard' experimental feature
- Added 'Location HUDs - Prologue Pond: Normalq  boat color' experimental feature

### Better Gifts

- Close button on popup is now always clickable
- Updated styles

### Better Inventory

- Added 'Sort inventory alphabetically' option
- Added 'Better Inventory: Add list of all items to top of inventory pages' to experimental settings
- Updated styles

### Better Items

- Improved performance of item details display on hover
- Moved obtain hint to after description in item details
- Updated image size so that all popups are the same size
- Fixed MHCT links in item views
- Updated styles

### Better Journal

- Moved 'Journal tags' from experiments to an option
- Added more journal text replacements
- Added a number of new item colors
- Fixed bug in replacements not applying to all entries
- Updated rank-up entry to show new shield
- Added styles to more entries
- Improved performance of text replacements
- Added 'Delete Journal History' button in advanced settings
- Fixed Loot list not working correctly for some entries
- Updated rank up entry to include the user's new shield
- Added date to historical journal entries
- Added ability to select page by clicking on the '1 out of X' text
- Fixed issues with ordering and incorrect saving of journal entries

### Better Maps

- Added School of Sorcery to sorted maps
- Added M1K Solo to sorted maps
- Updated scroll shop display to make it more readable
- Updated scroll inventory to hide and lock scrolls that are locked or hidden with Inventory Lock and Hide
- Updated scroll inventory UI, updating text and display
- Maps will now automatically update map data when opening
- Updated various styles

### Better Marketplace

- Added 'View All' button to favorites
- Added functionality to support saving unlimited favorites in the future
- Updated styles

### Better Mice

- Optimized performance of mouse hover display
- Fixed issue with 'Show available mice in sidebar' setting not working
- Attraction rate list is now dynamically styled to be the most readable

### Better Quests

- Update library assignment window to show details and summary of each assigment
- Added Scholar Charm and Wisdom tome owned amounts to the library assignment window
- Updated smash assignment link to automatically open Hunter's Hammer rather than linking to the page
- Updated styles

### Better Send Supplies

- Fixed minor display issues

### Better Tournaments

- Added hover states to tournament bar sections
- Various style updates

### Better Travel

- Added Forbidden Grove to Travel Window
- Removed Acolyte Realm from Travel Window
- Updated menu icons
- Added Bountiful Beanstalk travel reminder
- Added School of Sorcery travel reminder
- Added Feature Flags to disabled specific travel reminders

### Better UI

- Added ability to toggle Select2 dropdowns on Friends page by clicking on the label
- Added more Adventure Book styles
- Updated Gifts menu icon
- Updated bait disarmed horn message icon
- Updated various styles

### Catch Rate Estimator

- Catch rates are now shown as 100% when an Ultimate Charm is equipped

### Debug

- Added 'Log all events' setting to log all eventRegistry events

### Experiments

- Added 'Emotes in Corkboard' setting to replace Discord emote text with actual emotes, currently only works with :jerry:
- Added 'Location HUDs - Prologue Pond: Normal boat color' setting to change the color of the boat in Prologue Pond
- Added 'Favorite Setups - Include mobile favorites'

### Favorite Setups

- Added 'Include mobile favorites' experimental setting

### Fixes

- Improved item view URL redirection handling
- Fixed School of Sorcery button text shadow color
- Fixed School of Sorcery Drop out button height

### FLRT Helper

- Fixed bug where all items where shown and not just tradeable items

### Inventory - Open All but One

- Removed button from Kilohertz Processors to avoid accidental use

### Inventory Lock and Hide

- Hidden items are now hidden in the trap selector
- Locked and Hidden items are now locked and hidden in the map scroll inventory

### Journal Changer

- Fixed issue where journal would be changed on other people's profiles
- Added School of Sorcery

### Location HUDs - Bountiful Beanstalk

- Fixed display of quick craft buttons
- Fixed quick craft buttons showing success when not successful
- Updated various styles

### Location HUDs - Burroughs Rift

- Updated various styles

### Location HUDs - Floating Islands

- Updated various styles

### Location HUDs - Foreword Farm

- Added inventory toggle persistence
- Updated various styles

### Location HUDs - Fungal Cavern

- Updated various styles

### Location HUDs - Furoma Rift

- Fixed issues with recall data showing NaN and not updating properly
- Updated various styles

### Location HUDs - Moussu Picchu

- Updated various styles

### Location HUDs - Prologue Pond

- Added 'Normal boat color' experimental setting to change the color of the boat
- Updated various styles

### Location HUDs - Queso Region

- Updated various styles

### Location HUDs - Table of Contents

- Added writing simulator. This will simulate multiple writing sessions and show the results
- Updated various styles

### Location HUDs - Toxic Spill

- Updated various styles

### Location HUDs - Whisker Woods Rift

- Fixed Taunting charm warning displaying too early
- Added easter egg where Black Widow's eyes will glow sometimes
- Updated various styles

### Lucky Golden Shield Duration & Reminder

- Removed 'Show exact time, including seconds' setting
- Fixed display alignment

### Native Dark Mode

- Updated styles

### Ultimate Checkmark

- Updated item lists

### Other

- Optimized performance and memory usage
- Moved all external styles to be bundled with the extension
- Removed left over debugging code

## Version 0.44.4

- Fixed Journal History saving other hunter's journals

## Version 0.44.3

- Fixed errors in Journal History saving/loading
- Fixed 'Show available mice in sidebar' setting not working

## Version 0.44.2

- Fixed Inventory Lock and Hide displaying an error

## Version 0.44.1

- Minor background fixes

## Version 0.44.0

### Added

- Added 45 new Custom HUDs options
- Added 7 new Custom Backgrounds options
- Added a 'Better UI: Beta Styles' experiment to test new styles

### Changed

- Updated Native Dark Mode styles
- Updated Journal Privacy Module to use blur with a setting for using transparency
- Removed triggering horn when clicking 'Resume' after a King's Reward
- Updated various styles
- Miscellaneous improvements

### Fixed

- Fixed issues with Journal History not consistently loading
- Fixed conflict between Open All But One and Only Open Multiple
- Fixed an issue with some MHC links not working
- Fixed issues with mobile camp view
- Fixed issues with base quantity counter modules not showing correctly
- Various other bug fixes

## Version 0.43.3

- Fixed Clear Cached Data button refreshing before clearing

## Version 0.43.2

- Miscellaneous style changes
- Fixed Prelude map grouping
- Fixed Hidden Depths length offset in Icerberg Location HUD
- Fixed title percent being truncated in Legacy HUD
- Fixed trap skin images not showing when equipping
- Fixed Favorite Setups slow loading and editing
- Fixed mouse and item MHCT link destinations
- Fixed localized tournament times not correctly displaying
- Fixed Bountiful Beanstalk Location HUD not showing the correct crafting amounts

## Version 0.43.1

- Fixes minor issues in Sorted maps tab
- Updates Native Dark Mode mice styles

## Version 0.43.0

- Fixed issue with data files not being updated on a new version.
- Fixed issues with traveling and other requests failing.
- Updated Native Dark Mode styles.
- Added styles and Enerchi recall calculations to Furoma Rift Location HUD.
- Fixed issue with non-gift of the day items not being skipped in Better Gifts.
- Updated Better Gifts return and accept button sizes.
- Fixed issue with Legacy HUD settings not correctly being applied.
- Fixed Valour Rift Simulator secrets value display wrong value.
- Added School of Sorcery Location HUD.
- Added `better-kings-reward-no-horn` flag to disable the horn sounding after claiming a King's Reward.
- Added `catch-rate-estimate-more-refresh` flag to restore more aggressive refreshing in the Catch Rate Estimator.
- Minor bug fixes and improvements.

## Version 0.42.1

- Fixes styles in Queso Region Location HUD
- Fixes Show Auras breaking on new aura
- Updates Dark Mode styles

## Version 0.42.0

### New Features

- Added 'Native Dark Mode' beta feature
- Legacy HUD and related features are no longer experimental, they've been moved to the main features list

### Better Maps

- Fixed reward not being claimable when defaulting to Sorted tab
- Removed persistent sticky feature, as it was causing issues
- Fixed profile tooltips alignment
- Updated styles

### Better Mice

- Fixed mouse stat sorting not applying when on a Hunter's profile

### Better Travel

- Added a search feature to the travel window

### Better UI

- Updated styles for a variety of elements

### Dark Mode Updates & Tweaks

- Updated styles

### Journal Changer

- Added fallback to last chosen theme when traveling to a location without a theme available

### Lucky Golden Shield Duration & Reminder

- Updated timing to better sync with horn timer

### Location Dashboard

- Updated all Living Garden region information
- Updated text seperators to be more consistent

### Location HUDs - Fiery Warpath

- Updated styles

### Location HUDs - Iceberg

- Fixed errors in progress calculations
- Updated styles

### Location HUDs - Labyrinth

- Updated styles

### Location HUDs

- Minor style updates for various locations, like Living Garden Region and Moussu Picchu

### Other

- Renamed 'Better Item View' to 'Better Items'
- Added more checks and safeguards to prevent errors
- Miscellaneous style updates
- Moved map height changes from 'Better Maps' to 'Taller Windows'
- Minor bug fixes and performance improvements

## Version 0.41.1

- Fixes unique loot count display in progress log
- Allows unselecting "Select random" buttons in Better Gifts
- Fixes map heights
- Fixes Bountiful Beanstalk Location HUD crafting amounts
- Updates Better Send Supplies styles
- Alphabetizes map location list
- Minor style updates

## Version 0.41.0

### New Features

- Added "Delayed Menus" experiment to delay the opening of menus
- Added "Legacy HUD Tweaks" experiment to tweak the Legacy HUD
- Added "Legacy HUD" experiment to enable either part or all of the Legacy HUD
- Added "Shield Goes to Camp" experiment which will update the shield to link to the camp unless you're already there
- Added "Sticky Popups" experiment to make popups/overlays sticky
- Added "Unique Loot Count" experiment to show the total and unique loot counts in your progress log

### Better Gifts

- Updated styles

### Better Inventory

- Added cap of 200 items being opened at once

### Better Journal

- Refactored journal processing for more stablility
- Fixed image duplication when viewing historical mouse catch entries
- Updated replacements
- Added new crown journal entry styles
- Update styles

### Better Maps

- Fixed issue with "Default to Sorted tab" not working
- Updated scroll shop tab to be easier to navigate
- Added ability to drag sticky mouse details popup out of map and keep it open
- Updated styles
- Updated 'Show goals in sidebar' setting to default to disabled

### Better Send Supplies

- Updated styles

### Better Shops

- Added "Limit 1" to items that have an inventory limit

### Better Travel

- Fixed favorite buttons not showing
- Updated styles

### Better UI

- Added `no-kingdom-link-replacement` feature flag to disable kingdom link replacement
- Updated styles

### Experiments

- Added "Delayed Menus" experiment to delay the opening of menus
- Added "Legacy HUD Tweaks" experiment to tweak the Legacy HUD
- Added "Legacy HUD" experiment to enable either part or all of the Legacy HUD
- already there    Added "Sticky Popups" experiment to make popups/overlays sticky
- Added "Unique Loot Count" experiment to show the total and unique loot counts in your progress log
- Big Timer - Fixed issue with timer not showing
- Big Timer - Updated styles for Legacy HUD
- Journal Tags - Updated styles
- favicons

### Inventory Open all but One

- Added cap of 200 items being opened at once

### Location Dashboard

- Added ability to click on the location name to travel to the location
- Updates Bountiful Beanstalk display
- Updates Fiery Warpath display
- Updates Floating Islands display

### Location HUDs: Bountiful Beanstalk

- Removes room loot title change
- Updates crafting button amounts
- Updates styles

### Location HUDs: Fiery Warpath

- Fixed easter egg activation position and streak container styling

### Location HUDs: Floating Islands

- Style updates

### Location HUDs: Spring Egg Hunt

- Add ability to right-click on tile while playing Eggsweeper to mark with a flag
- Updated styles

### Quick Send Supplies

- Added seperator in options for clarity
- Updated styles

### Show Auras

- Updated styles

### Taller Windows

- Updated Airship customizer window to be full height
- Updated styles

### Other

- Updates error page styles
- Performance improvements and minor bug fixes

## Version 0.40.4

- Fixes Send Supplies width

## Version 0.40.3

- Fixes cheese selectors dissapearing
- Addes Legacy HUD tweaks experimental feature

## Version 0.40.2

- Fixes sorted tab default toggle

## Version 0.40.1

- Fixes "Default to Sorted tab" setting not correctly saving

## Version 0.40.0

### New Features

- Added "Hide Daily Draw" feature
- Added "Show Auras" feature

### Better Inventory

- Updated styles

### Better Item View

- Updated hover popup to not cache data as aggresively
- Updated hover popup text to "You own:" to be consistent
- Minor style updates

### Better Journal

- Added "Journal Tags" experimental feature
- Fixed alignment of gold and points icons
- Fixed images not correctly display in historical entries
- Fixed issue where the loot list could fail
- Added a slight animation to crown entries
- Re-added higher resolution lucky catch icon

### Better Maps

- Added "Default to Sorted tab" option
- Updated AR rate color coding
- Added "Community maps information" experimental feature
- Fixed issues with map sidebar trying to request data that wasn't there
- Fixed issue that caused hunters to not go inactive even without interaction

### Better Mice

- Fixed hover popup refreshing inconsistently
- Fixed interaction between Better Maps sidebar list and mice sidebar list
- Minor style updates

### Better Send Supplies

- Added "None" option for pinned item choices

### Better Shops

- Added ability to hold the shift key to change quantity buttons from adding to subtracting the amount
- Minor style updates

### Better Travel

- Minor style updates

### Better UI

- Added styles for maintenance page
- Minor style updates

### Catch Rate Estimate

- Updated triggers for display refresh
- Fixed multiple refreshes happening at the same time

### Custom Shield

- Fixed issue with title shield not displaying

### Dark Mode

- Minor style updates

### Data Exporters

- Added "Journal Entries" exporter
- Added "Favorite Setups" exporter

### Debug

- Added "Don't close hover popups on mouseout" option for debugging

### Experiments

- Added "Big Timer" experimental feature
- Added "Replace Favicon" experimental feature
- Added "Journal Tags" experimental feature
- Added "Community maps information" experimental feature
- Removed "Location HUDs - Iceberg: Always show progress details" experimental feature, as it is no longer experimental

### Journal Changer

- Fixed issue with journal entries not being replaced

### Favorite Setups

- Minor style updates

### Image Upscaling

- Drastically improved performance and speed
- Fixed image flickering when replaced
- Fixed journal theme image upscaling leading to misaligned images

### Inventory Lock And Hide

- Minor style updates

### Keyboard Shortcuts

- Fixed disarming cheese/charm shortcuts

### Larger Skin Images

- Fixed images not displaying

### Location HUDs

- Fixed a number of issues with the cheese selectors for a number of locations
- Updates cheese selector styles

### Location Huds: Balack's Cove

- Fixed issue with wrong phase being displayed
- Improved timer countdown interval
- Minor style updates

### Location Huds: Bountiful Beanstalk

- Updated Royal Beanster crafting amount

### Location Huds: Iceberg

- Added ability to toggle progress tooltip data by clicking on the progress stats
- Style updates

### Quick Filters And Sort

- Minor style updates

### Quick Send Supplies

- Added "None" option for item choices

### TEM Crowns

- Updated styles

### Other

- Improved performance and memory usage
- Added more checks and caching around remote requests

## Version 0.39.1

- Fixes Boutiful Beanstalk Location HUD blocking normal crafting buttons
- Fixes Copy ID Button hide button setting not hiding the button
- Adds Big Timer experimental feature (click on the timer in the HUD to toggle after enabling)

## Version 0.39.0

### Better Inventory

- Updated recipe styles
- Minor style updates

### Better Item View

- Added item details on hover in journal entries
- Minor style updates

### Better Journal

- Reverted progress log changes
- Updated journal replacements
- Style updates

### Better Maps

- Added Bountiful Beanstalk map to the Sorted tab
- Minor style updates

### Better Mice

- Added current Relic Hunter location to the Relic Hunter mouse popup
- Adds setting to show currently available mice in the sidebar
- Adds crowns to hover view
- Minor style updates

### Better Shops

- Minor style updates

### Better UI

- Various style updates

### Catch Rate Estimator & Minlucks

- Fixed issues with display not updating
- Added an option to hide the button and allow clicking on the profile picture to copy your ID

### Custom HUD

- Added "\"Midnight"\" custom HUD (pairs perfectly with Dark mode!)

### Dark Mode Updates & Tweaks

- Various style updates

### Journal Changer

- Fixed style conflict with Censor Journal Names userscript

### Larger Skin Images

- Fixed unowned skins not displaying images
- Updated loading method to speed it up

### Location Dashboard

- Added Bountiful Beanstalk to Location Dashboard
- Removed broken UU display for Valour Rift
- Updated text to be more consistent

### Location Huds: Bountiful Beanstalk

- Added quick purchase buttons for cheeses
- Added ability to toggle room details panel
- Style updates

### Location Huds: Event Regions

- Updated Spring Egg Hunt styles

### Location Huds: Harbour

- Added Harbour Location HUD styles

### Location Huds: Living Garden Region

- Updated backgrounds to use custom images with slight edits
- Minor style updates

### Quick Filters And Sort

- Minor style updates

### Show Auras

- Updated to force block to always appear under the TEM
- Minor style updates

### Wisdom In Stat Bar

- Fixed automatic refresh not updating value automatically

### Other

- Added better handling of data retrieval and caching

## Version 0.38.0

### Added

- Adds "Hide Daily Draw" beta feature
- Adds trap selector styles to Better UI
- Adds "Highlight missing eggs" to SEH egg popup
- Adds current Relic Hunter location to the Relic Hunter mouse popup

### Changed

- Updates Better UI styles - adds trap selector styles
- Updates styles for Windmill Location HUD
- Adds little easter egg when clicking on windmill speed for Windmill Location HUD
- Updates Show Auras (only show icons) spacing
- Updates Show Auras to always display under the TEM
- Minor style updates

### Fixed

- Fixes mice display issue in Burroughs Rift Location HUD
- Fixes Better Journal checking for flag/experiment setting
- Fixes minor issues in Better Journal
- Fixes update migration running once per update, rather than just once

## Version 0.37.2

- Adds icon to Profile Scoreboard Search in settings
- Fixes gold and points alignment in journal entries
- Miscellaneous fixes for data retrieval and caching edge cases

## Version 0.37.1

- Fixes Journal History saving other players' journal entries
- Reverts Better Item View & Better Mice popup moving changes

## Version 0.37.0

### New Features

- Journal History is now available in Better Journal!
- Adds "Scoreboard Search on Profiles" feature to easily find a friend's rank on a scoreboard

### Better Item View

- Moved the crafting/smashing details to the side
- Fixed the window moving after drop rates load
- Minor style updates

### Better Journal

- Added Journal History
- Fixed a few issues with replacements
- Updated the progress log entrt to be more readable
- Style updates

### Better Maps

- Adds a Sidebar block showing the current map's mice/items
- Updates the Sorted tab to allow for sorting by location for maps
- Style updates

### Better Mice

- Fixed the window moving after drop rates load
- Minor style updates

### Better Shops

- Style updates

### Better UI

- Fixes exact title percent that shows on hover not updating after a hunt
- Adds an easter egg when using the Scrambles item
- Minor style updates

### Catch Rate Estimator

- Makes mice names clickable to open the mouse view

### Copy ID Button

- Minor style updates

### Hover Profiles

- Fixes popup hiding too quickly when hovering over it

### Image Upscaling

- Performance improvements

### Location HUDs: Bountiful Beanstalk

- Adds "Inventory box in one row" setting in experimental features to show the inventory in one row

### Location HUDs: Floating Islands

- Fixes some HUD elements not updating when traveling to a new island
- Minor style updates

### Show Auras

- Adds settings to change the display style - List, Grid, or Icons only
- Adds tooltips to show duration and remaining time
- Style updates

### Other

- Fixes issues with AR data not being cached
- Adds settings migrations for some settings keys being renamed
- Updates the settings page to show the current version of the extension

## Version 0.36.0

### New Features

- Adds "Hide News Ticker" module
- Adds a number of new settings to various modules
- Adds a handful of new experimental features

### Better Gifts

- Minor style updates

### Better Inventory

- Fixes the recipe results tooltip not showing quickly & not caching the data
- Fixes recipe results tooltip not showing on page navigation, only on refresh
- Minor style updates

### Better Item View

- Adds a "Show Drop Rates" setting
- Minor style updates

### Better Journal

- Updates Journal replacement logic to happen more efficiently, quickly, and consistently
- Fixes issues with replacements happening multiple times
- Adds more styles for journal entries
- Adds a setting for "Show Gold and Points icons"
- Adds a setting for "Unique Loot Colors"
- Adds unique loot color for Snowball charms
- Minor style updates

### Better Maps

- Minor style updates
- Fix AR data not being cached

### Better Marketplace

- Adds a setting to show price history charts on category pages

### Better Mice

- Adds a "Show Attraction Rates" setting, Minor style updates
- Updates mice Group and Subgroup to be on two lines in Mouse popup
- Minor style updates

### Better Shops

- Adds a "Hide max quantity owned" setting,
- Adds a "Show quantity & max buttons" for buy amount
- Adds ability to hit enter while typing in an input field instead of clicking the buy button. Hitting enter a second time will confirm it.

### Better UI

- Fixes delete button being hidden in inbox
- Updates game settings styles
- Adds styles for the Tsuitu's autoloader
- Minor style updates

### Custom Horn

- Adds Spring Egg Hunt horn as an option

### Custom HUD

- Adds two more options for the Custom HUD background

### Experiments

- Adds new experiment: Iceberg progress stats always visible
- Adds new experiment: New settings styles
- Adds new experiment: New settings styles (columns)
- Adds new experiment: Scoreboard search on Hunter Profiles
- Adds new experiment: Show mice details on hover in journal
- Shortens Location HUD toggle button text

### Favorite Setups

- Fixes bugs with favorite setups showing
- Saves location when saving setup
- Suggests setups for a location

### Fixes

- Fixes tab heights

### Hover Profiles

- Adds loading display
- Fixes issues with multiple requests happening to fetch data

### Image Upscaling

- Updates processing logic to be more efficient and less memory intensive

### Inventory - Only Open Multiple

- Fixes issue with Open button being available when it shouldn't be

### Journal Changer

- Fixes theme being randomized more than once per day

### Location HUDs: Bountiful Beanstalk

- Updates the inventory and loot multiplier panels to be save their toggle state
- Makes the giant more visible during chase
- Adds slight animations
- Minor style updates

### Location HUDs: Event Location

- Adds Spring Egg Hunt styles

### Location HUDs: Folklore Forest Region

- Minor style updates

### Location HUDs: Iceberg

- Adds ability to scroll the map
- Adds setting for always showing the progress tooltip
- Adds floating animation to the Iceberg in the HUD
- Minor style updates

### Location HUDs: Labyrinth

- Adds easter egg when clicking on the current tile or another tile
- Updates gem scrambling animation
- Fixes the lantern reminder animating on every horn, instead of just once
- Minor style updates

### Location HUDs: Living Garden Region

- Adds ability to click to equip cursebreaking charms in Cursed City
- Minor style updates

### Location HUDs: Toxic Spill

- Minor style updates

### Lucky Golden Shield Duration & Reminder

- Fixes expiry time being off by a number of hours

### Show Auras

- Fixed duplication of icons, Style updates
- Hides Jetstream aura to make the display less cluttered

## Version 0.35.6

- Fixes error when getting AR data on sorted tab

## Version 0.35.5

- Fixes error when getting cached AR data _again_

## Version 0.35.4

- Fixes setting migration overwriting settings

## Version 0.35.3

- Fixes error when getting cached AR data

## Version 0.35.2

- Fixes Better Journal styles regression
- Adds "Convert weeks and months to days" setting to Lucky Golden Shield Reminder to match the display on mobile
- Fixes Lucky Golden Shield Reminder not correctly showing the correct time remaining and instead being off by a few hours
- Removes `items-marketplace-hidden.json` and instead fetches it from api.mouse.rip
- Removes `m400-locations.json` and instead fetches it from api.mouse.rip
- Removes `relic-hunter-hints.json` and instead fetches it from api.mouse.rip
- Excludes Error Reporting functionality from the Userscript build
- Removes onboarding tutorial
- Fixes Lucky Golden Shield alignment

## Version 0.35.1

- Fixes issue with settings not correct reading the new value

## Version 0.35.0

### Added

- Adds Gilded Birthday and Party Size Gilded Birthday maps to the Sorted tab in Better Maps
- Adds Birthday (Year 16) as an option for Custom Shield
- Adds Beta Features to the settings page
- Adds Show Auras in Trap Selector beta feature
- Adds Larry's Links beta feature
- Adds a `location-hud-toggle` flag that shows an icon in the top menu that will toggle the current Location HUD on and off
- Adds a `favorite-setups-toggle` flag that shows an icon in the top menu that will toggle the Favorite Setups on and off
- Adds a "Show toggle icon in top menu" setting to Journal Privacy to be able to toggle it on and off
- Adds Favorite Setups and toggling Inventory Lock and Hide to Keyboard Shortcuts

### Changed

- Updates Birthday event HUD styles, adds higher quality images, adds a fun room hover animation, the ability to drag the vending machine hat around, and ability to change the vending machine can color, and fixes the reminder date text alignment
- Removes the Birthday even shield unless it is selected in Custom Shield
- Updates Gnawnia Express Station Location HUD styles
- Updates Hover Profile to be more stable and correctly display itself
- Updates Fixes module to make event backgrounds still show on narrow screens
- Updates Custom Shield to handle previewing shields correctly and interacting with LGS Reminder
- Updates Hide Footer to be able to be toggled without a refresh
- Updates Inline Wiki to be able to be toggled without a refresh
- Updates Hide Sidebar to be able to be toggled without a refresh
- Updates Hide Sidebar to be enabled by default
- Updates Hide Share Buttons to be enabled by default
- Updates Import / Export Settings to be able to drag in an exported file to import it, format it, or reset back to default, and various other style updates
- Updates Better UI styles
- Updates Better Item View styles
- Updates Better Journal styles
- Updates Better Maps styles
- Updates Better Shops styles
- Updates various other styles
- Removes the local event environment data files and instead fetch them remotely
- Removes the `disable-mh-improved-tooltips` flag
- Updates Dark Mode styles with a variety of changes and improvements
- Updates the Valour Rift Location Dashboard to show Umbra run state
- Updates Inventory Lock and Hide to be able to Alt+Click to lock/unlock items and Shift+Alt+Click to hide/show items.

### Fixed

- Fixes power type filter not showing in Quick Filter and Sort
- Fixes LGS Reminder alignment _again_
- Fixes Better Journal replacements not applying in some cases
- Fixes Favorite Setups not correctly showing
- Fixes Favorite Setups setups being lost when toggling the module
- Fixes Inventory Lock and Hide not correctly applying
- Fixes Inventory Lock and Hide settings being lost when toggling the module
- Fixes Custom Shields not correctly applying without a refresh
- Fixes Userscript styles in Better UI not correctly applying
- Fixes various issues related to King's Crowns
- Fixes issues with Inventory Lock and Hide interface and styles
- Fixes trap selector Keyboard Shortcuts not working
- Fixes other minor bugs and style issues

## Version 0.34.0

### Added

- Adds Birthday maps to Better Maps sorted tab
- Adds Larger Codices feature
- Adds quantity display in trap selector for SSDB Toothlet Counter & Printing Press Paper Counter
- Adds new storage mechanism for cached data & sub-settings

### Changed

- Updates userscript styles, adds flags to toggle each individually
- Removes old event locations from Favorite locations
- Makes pirate airship bob up and down in FI

### Fixed

- Fixes LGS Reminder alignment
- Fixes CRE not refreshing
- Fixes Custom CSS not applying
- Fixes Custom Backgrounds not applying
- Fixes Better Gifts gift order not applying
- Fixes Better Travel location favorites not saving

## Version 0.33.0

### Added

- Adds "SSDB Toothlet Counter" feature module
- Adds "Printing Press Paper Counter" feature module
- Adds `fi-draggable-airship` beta feature

### Changed

- Updates Better UI userscript styles to be toggleable with flags
- Updates Floating Islands Location HUD to add a slight bob animation to pirate airships
- Updates Better Journal loot list to also show convertibles as a list

### Fixed

- Fixes Custom CSS not applying
- Fixes Custom Backgrounds not applying
- Fixes Floating Islands Location HUD not applying when taking off from launchpad
- Fixes Better Gifts gift order not applying
- Fixes Better Travel location favorites not saving

## Version 0.32.0

### Added

- Adds "Larger Skin Images" feature module
- Adds "Journal styles" setting in Better Journal
- Adds "Journal text replacements" setting in Better Journal
- Adds "Show loot icons" setting in Better Journal
- Adds "Show loot icons (minimal)" setting in Better Journal
- Adds "Show loot as list" setting in Better Journal
- Adds Codex category to Ultimate Checkmark
- Added Rare Mousoleum Treasure Chest, Rare Bounty Reward, Bounty Reward, Empyrean Treasure Trove, High Altitude Treasure Trove, and Low Altitude Treasure Trove to Ultimate Checkmark treasure chests.
- Adds custom styles for Labyrinth location entries in Better Journal
- Adds subtle animation and background styles to Ultimate Charm entries in Better Journal
- Adds "Hide Codices" feature module
- Adds ability to hit Enter in Quick Send Supplies after filling in amount
- Adds subtle background animation to Valentine's bonus mice catches in Better Journal
- Adds "Use smaller images" setting in Better Marketplace
- Adds sorting by location or Drop Rate for Scavenger maps in Better Maps
- Adds Jetstream countdown to Floating Islands Location HUD

### Changed

- Updates Delayed Tooltips to be use a different method with less conflicts
- Updates position and alignment of lgs-reminder element
- Updates hiding of minluck button for trap image view
- Updates max-height for Travel Menu in Better Travel
- Updates Journal Theme Changer to use less requests
- Updates travel settings key in Better Travel (will reset Travel Window settings)
- Updates docs in GitHub
- Updates position of word count entry in folklore-forest.css
- Updates Image Upscaling & Transparency styles
- Updates Favorite Setups button and image sizing
- Updates background color of inventory bag item image in floating islands HUD
- Updates module names and descriptions
- Updates settings titles and descriptions
- Updates settings styles
- Updates Better Gifts buttons & styles
- Updates vrift styles/sim link
- Updates loading error message and makes it dismissable
- Updates Location Dashboard refresh to only travel to locations in the dashboard
- Updates LNY map height
- Updates Lucky Golden Shield reminder to tick in tune with the horn countdown
- Updates module settings to show/hide when enabling or disabling a module
- Updates Relic Hunter hints
- Updates Favorite setups component picker to have a 'Use currently equipped' button

### Fixed

- Fixes Better UI to work with new layout
- Fixes Quick Filter and Sort to work with new layout
- Fixes Favorite Setups to work with new layout
- Fixes Prestige Base stats to work with new layout
- Fixes Floating Islands Location HUD changes disappearing
- Fixes Location HUDs not updating when actions are taken
- Fixes Ultimate Checkmark showing duplicate categories
- Fixes Journal replacements not always applying
- Fixes animation issue in hover-profiles
- Fixes issue with sentry sending user hashes
- Fixes Custom Backgrounds and Inventory locking not applying on page change

### Removed

- Removes usage stats
- Removes remote optional ultimate checkmark syncing
- Removes `journal-icons`, `journal-icons-all`, and `journal-list` feature flags (moved to options)
- Removes larger skin images from Better UI (moved to own module)

## Version 0.31.5

- Moves new LGS Reminder style to an option
- Fixes LGS Reminder alignment
- Fixes spacebar not working while in Fiery Warpath
- Adds dragging/scrolling to the lantern height map on the HUD
- Updates reward image size/position in LNY reward popup
- Adds ability to dismiss Taunting charm warning in Whisker Woods Rift Location HUD
- Adds ability to reorder Favorite Setups
- Fixes minor journal entry styles

## Version 0.31.4

- Adds Lunar New Year maps to the Sorted map tab of Better Maps
- Adds `journal-list` feature flag to display journal loot in a list
- Updates `journal-icons-all` to use transparent images
- Removes the 99 item limit when sending paid gifts to friends
- Adds a warning in Whisker Woods Rift when you have high rage or LLC equipped but not a Taunting charm
- Updates the LGS reminder display to be more like the display on Hunter Profiles
- Adds Event Location styles for Lunar New Year, including the ability to drag or scroll the lantern height map
- Updates Living Garden Location HUD to Garden, City, Desert markers on ingredients
- Updates Cursed City Location HUD to show curse name & necessary charm without having to hover
- Fixes a potential error happening when toggling quill visiblity in Table of Contents
- Updates Better Journal styles to not break for certain entries or mess up the formatting of event entries
- Fixes Catch Rate Estimator wrapping mice names to a new line
- Fixes broken tooltips inside of Hover Profiles
- Fix item classification not showing for item views
- Removes shadow on Larry when hovering over him on an item view due to a weird rendering issue
- Fixes Inbox arrow showing a line between the arrow and the text
- Fixes Journal Changer trying to change to unowned journals
- Updates Better Journal to not rewrite LNY entries
- Updates Better Journal to rewrite the extra Slayer entry to be one line
- Fixes a grammar mistake in purchase complete journal entries
- Updates Better Gifts styles to look a bit nicer for the gift selector
- Fixes button postion on news posts in the Inbox
- Fixes image displays in news posts, adds fun hover state to them
- Fixes display issues with Bristle Woods Rift Location HUD
- Minor other style updates and fixes to various modules
- Fixes Better Quests showing the wrong number of required Library Points for M400 Bait Assignment
- Updates Favorite Setups to arm bait last when equipping a setup
- Updates Relic Hunter hint display to use the proper article before an environment name

## Version 0.31.3

- Fixes Custom Styles not applying in the correct order

## Version 0.31.2

- Fixes default state for Wisdom in Stat Bar
- Removes 'Module Template' from module list

## Version 0.31.1

- Fixes journal icons always showing

## Version 0.31.0

### Added

- Adds Wisdom in Stat Bar feature
- Adds Journal Changer feature
- Adds Mousoleum Location HUD
- Adds Laboratory Location HUD
- Adds minigame to Fiery Warpath HUD, first click on the streak display to activate and then click in the HUD to launch missiles
- Adds a power type indicator to Favorite Setups
- Adds `journal-icons` and `journal-icons-all` beta testing features
- Adds Better UI styles for tsitu's Location Catch stats script
- Adds Gnawnia Rift Location HUD styles
- Adds more custom entry styling to Better Journal
- Adds a Blueprint option to Custom HUD
- Adds a quick spin animation to the player icon when clicking (or shift-clicking) on it in Valour Rift Location HUD
- Adds a better link to the sim popup in Valour Rift Location HUD

### Changed

- Alphabetizes item list for Quick Send Supplies and Pinned Send Supplies settings
- Updates the size of the title shield slightly
- Updates Better Quests to not show the Quest tab if not Lord/Lady
- Updates Favorite Setups edit/delete buttons to be more consistent
- Updates Better King's Reward to honk the horn after successfully submitting the puzzle
- Updates Better Journal's entry rewriting to save entries in IndexDB to avoid rewriting the same entry multiple times
- Updates Bristle Woods Rift Location HUD styles
- Updates Valour Rift Location HUD styles
- Updates Image Upscaling to look nicer in more places
- Updates most modules to take effect immediately when settings are changed, rather than requiring a page refresh
- Updated error reporting to be more helpful
- Minor style updates to Better UI and other modules

### Fixed

- Fixes Better Gifts not sending or claiming all gifts
- Fixes Favorite Setups trying to generate a name on first save
- Fixes LGS reminder alignment and styles
- Fixes Iceberg Location HUD Hidden Depths length
- Fixes Burroughs Rift Location HUD mist showing wrong color at 6
- Fixes Hide Daily Reward Popup not correctly hiding the popup _finally_
- Fixes Better UI style conflicts with Profile+
- Fixes Location HUD cheese selectors showing after traveling away
- Fixes Floating Islands Location Dashboard not correctly showing the correct tiles
- Fixes Sunken City Location HUD zone name size
- Fixes User Highlighting not showing after the data has been cached
- Removes the shadow from the HUD when using the blueprint background
- Fixes Gnawnia Rift not showing cheese quantities in tooltips
- Fixes too tall Theme Preview popup
- Fixes various minor bugs and style issues

## Version 0.30.5

- Fixes locked inventory items not correctly locking

## Version 0.30.4

- Fixes Catch Rate Estimator not showing
- Updates Valour Rift Location HUD styles

## Version 0.30.3

- Fixes Favorite Setups title randomize button not showing
- Fixes trap math window cutting off text

## Version 0.30.2

- Fixes Favorite Setups throwing errors
- Adds a 'Randomize' button to the title when editing a setup in Favorite Setups, which will automatically generate a title for you
- Fixes Inventory Lock and Hide only show lock buttons on collectibles page, rather than all but collectibles page
- Fixes Hover Profiles not correctly reading cached data
- Fixes mice ARs not correctly reading cached data
- Fixes Folklore Forest visibility toggles not correctly checking available upgrades
- Fixes potential memory leak in tab handlers
- Adds a 'Blueprint' option to Custom HUD
- Updates rank progress bar to blend with Custom HUD background
- Updates style of Better Inventory display for when Full Width is disabled
- Fixes styling conflict between Inventory Lock and Hide and MouseHunt QoL Utilities userscript
- Fixes Burroughs Rift Location HUD not correctly updating when honking horn
- Fixes Better Journal making bonus loot journal entries look terrible
- Updates Better Shops styles
- Updates Better UI styles
- Updates Favorite Setups styles
- Updates Valour Rift Location HUD styles
- Updates Quick Send Supplies styles
- Fixes Quick Send Supplies not showing on results for friend search
- Fixes LGS reminder positioning

## Version 0.30.1

- Fixes issue with custom backgrounds not being applied

## Version 0.30.0

### Added

- Adds Inventory Lock and Hide feature
- Adds a new Design section to the settings page
- Adds Custom Background feature, allowing you to choose from an event background, different colors, or gradients
- Adds Custom HUD Background feature, allowing you to replace the blue marble background with a different color
- Adds Custom Horn feature, allowing you to replace the default horn with an event horn or a color
- Adds a `disable-mh-improved-tooltips` feature flag to disable the added tooltips on Mouse views and Item views
- Adds experimental `ultimate-checkmark-sync` feature flag to sync Ultimate Checkmark data via a server
- Adds 'Environment icon opens Travel Window' option to Better Travel
- Adds an M400 Helper option to Better Quests to enable/disable the helper
- Adds categories to the help/settings for Keyboard Shortcuts
- Adds 'Go to Wiki' to Keyboard Shortcuts
- Adds 'Open Travel Window' to Keyboard Shortcuts
- Adds 'Travel to previous location' to Keyboard Shortcuts
- Adds 'Show larger images' option for Better Inventory
- Adds confirmation to Location Dashboard refresh before traveling
- Adds Seasonal Garden Location HUD styles

### Changed

- Updates 'Clear Cache' button to also remove cached sessionStorage data
- Updates clover icon to be more aligned and fade out in lucky catch journal entries
- Updates Moussu Picchu Location HUD styles
- Updates Table of Contents Location HUD styles
- Updates Folklore Forest region Location HUD styles
- Updates Whisker Woods Rift Location HUD styles
- Updates Table of Contents writing journal entry
- Updates Better Inventory styles to make images slightly bigger, add Riftstalker Set labels, and more
- Renames `twitter` feature flag to `social-noop`
- Disables M400 Helper travel button when in the correct location
- Simplifies text of M400 tasks to mostly fit on one line
- Updates Better Journal with some Whisker Woods Rift journal entry styles
- Updates Custom Shield to not remove event shields when set to the default shield
- Updates Keyboard Shortcuts to not process shortcuts when a King's Reward is active
- Updates the journal theme selector preview to match the journal
- Updates Larry Freebie journal entry color on dark mode
- FLRT Helper now defaults to all items if unable to fetch the tradable items data
- Updates Relic Hunter indicator on Travel map view to correctly show
- Updates colors used in many modules to be more consistent

### Fixed

- Fixes Valour Rift Location Dashboard reporting incorrect values for upgrades
- Fixes Minluck and Wisdom values not showing on Mouse View popups for Better Mice
- Fixes module loading when using the `no-<module>` feature flags
- Fixes Better Gifts correctly getting the amount of claimable actions
- Fixes some functionality not correctly working when changing pages
- Fixes display issues with Better Inventory when set to half width
- Fixes Folklore Forest visibility toggles for Silver and Golden Quill upgrades
- Fixes display of Favorited mice on the King's Crowns tab
- Reverts changes made to the shield in the stat bar
- Fixes Paste Hunter ID not correctly associating the snuid of the hunter, causing some tabs to load the wrong data
- Fixes settings not correctly showing that they saved or showing the refresh reminder message
- Updates Ultimate Checkmark to cache data for 5 minutes, allowing for faster loading of the page
- Updates user highlighting to cache data to avoid unnecessary requests
- Fixes M400 Helper not correctly processing S.S. Huntington IV correctly
- Fixes cheese selectors for Location HUDs not correctly displaying
- Fixes Custom Shield not correctly removing last saved shield when changing the setting
- Fixes Keyboard Shortcuts not checking default values for conflicting shortcuts
- Fixes Riftstalker Set text being black text on a black background for item tooltips
- Fixes the bait warning covering tooltips for Labyrinth Location HUD
- Fixes the 'Shuffle Doors' button not being clickable on the right side of the Labyrinth Location HUD
- Fixes Balack's Cove Location HUD not correctly showing the correct phase
- Fixes font size in Whisker Woods Rift tooltips
- Fixes incorrect chess piece count in Zugzwang's Tower Location HUD

## Version 0.28.1

- Fixes alignment of Relic Hunter icon/highlight on travel pages
- Fixes Accept All button returning gifts instead of accepting them in Better Gifts
- Fixes sorting not always showing on the mouse stats page for Better Mice
- Fixes incorrect icon in Floating Islands Location Dashboard entry
- Adds "Export Mice by Location" to Data Exporters
- Fixes typo of 'enerchi' in Furoma Rift Location Dashboard
- Fixes Siphon always showing 0 in Valour Rift Location Dashboard
- Replaces the Mouse Image popup with the normal Mouse popup on the King's Crowns display
- Fixes issues with Bottled Wind and Boss Countdowns in Floating Islands Location HUD
- Adds more styles in Better Maps
- Improves hover styles on King's Crown view in Better Mice
- Fixes hallway information showing above doors in Labyrinth Location HUD
- Improves styles for Labyrinth Location HUD
- Adds more styles for Bountiful Beanstalk Location HUD
- Fixes image display for Favorite Setups beta feature
- Adds help tooltips to Item and Mouse views with information about data and link to MHCT
- Adds `journal-icons` feature flag to display icons next to some loot items in journal entries

## Version 0.28.0

- Fixes invalid colors defined in HG CSS that causes certain elements to not appear correctly
- Fixes Larry's football challenge shield not correctly showing golden version
- Updates Travel Window to be fixed position
- Adds more global button styles
- Updates script loading process to prevent flickering while script loads
- Cleans up event location styles
- Fixes the width of the mice for the kings crown tab
- Updates consolation confirmation styles
- Removes close after sending option for Better Gifts
- Adds better handling to the location refresh travel checks
- Fixes environment errors when using Travel Window in event regions
- Fixes duplicate sunken city charm being displayed
- Adds beta Favorite Setups feature
- Adds Hide Daily Reward Popup feature
- Cleans up update notifications
- Fixes message item interactions not working correctly in the inventory
- Updates Delayed Tooltips to default to not being enabled.
- Fixes typos and cleans up language for settings and descriptions
- Updates settings to look fancy and slick
- Updates Kingdom menu to go to the News page rather than the Forum.
- Removes shadow on empty HUD icons
- Adds Clear Cache button to settings
- Add MH Improved icon to top menu
- Adds Location Dashboard refresh functionality
- Update cache keys
- Updates Delayed Tooltips to temporary disable while the Shift key is held down
- Adds smooth scrolling to Data Exporters display
- Adds Weekly & Friends scoreboard rankings to Data Exporters
- Adds Favorite Setups userscript export to Data Exporters
- Adds Daily Draw winner journal entry styles
- Adds Quick Invite field to Better Maps
- Removes most data files, updated to now fetch them from api.mouse.rip instead
- Updates color of Stuck Snowball journal entry
- Updates widths of MHCT item view table
- Adds a 'Default (low resolution)' option to Custom Shield to allow going back to the actual default shield
- Adds onboarding to guide users to the settings page
- Adds version and loaded modules to the `app.mhui` object.
- When loaded, a `mh-improved-loaded` event is fired through the `eventRegistry`.
- Don't show 'Arm Now' button anywhere but the inventory"
- Upscales more UI images and journal entry images
- Updates Travel Window to only show available locations
- Adds Mountain Location HUD styles

## Version 0.27.3

- Fixes not all scoreboards being available in data exporters

## Version 0.27.2

- Fixes return tradables button text
- Expands width of the Gifts menu item

## Version 0.27.1

- Fixes bug with travel window

## Version 0.27.0

- Adds Catch Rate Estimator feature.
- Adds FLRT helper feature.
- Adds a travel window.
- Adds more images upscaled images with transparency, including all bases.
- Hides the advent calendar in the menu if it's not December.
- Hides "Group: " prefix on mouseviews.
- Fixes image upscaling borders/sizes.
- Updates dark mode styles.
- Adds map refresh functionality.
- Fixes dark mode styles in Better Shops.
- Fixes margin and adds hover transition for GWH golem location images.
- Adds golem destination count to golems.
- Adds New Year's maps to sorted maps.
- Adds snowball showdown calculations when hovering over the HUD element.
- Updates user highlighting, adds a fancy profile for lead dev.
- Fixes a typo in custom shield settings.
- Modifies AR rate breakdowns and separates them with styles.
- Updates map styles for maps with 10 hunters.
- Aligns King's Reward text better, adds a hover state to the refresh button.
- Adds a full stop to more journal entries.
- Aligns more journal entry images.
- Adds "Arm Now" buttons to all charms in the inventory.
- Adds a Festive Spirit reminder.
- Fixes an issue with tooltips on profile pages.
- Adds wiki/MHCT links to marketplace items.
- Adds more styles for better UI.
- Removes the powertype filter from bases, allows toggling active filters.
- Updates environments to include the article, order, and a 2nd image.
- Adds more focus/active styles for elements with hover states.
- Makes the page loading indicator sit on top of the content, rather than a whole white screen
- Vertically aligns the 'Get More' button in the top menu
- Hides the 'My Profile' link in the top menu bar
- Updates padding, font-size, and border for hunter ID search input
- Adds a change in opacity when hovering over the title progress bar in the stat bar
- Repositions the shield/title in the stat bar to make the shield bigger
- Adds subtle shadow to profile image in hud stats bar
- Aligns marble background to top so that it doesn't jump when changing pages
- Adds more GWH style tweaks
- Fixes marketplace inbox alignment
- Adds start of Better Maps helper beta feature
- Removes shield z-index
- Fixes Open All But One button

## Version 0.26.1

- Adds 1,975 more images to the Image Upscaling list, bringing the total to 4,926 images!
- Fixes clearing keyboard shortcuts not saving
- Fixes passing parcel message item opening passing parcel collectible item view
- Fixes paste hunter id always going to own profile
- Fixes issues with ctrl key in keyboard shortcuts
- Fixes map corkboard styles in dark mode

## Version 0.26.0

- Adds debugging flags
- Removes update notifications in inbox
- Updates Paste Hunter ID to strip out non-numeric characters, so you can paste a string like 'Hunter ID: 1234567' and it will still work
- Clean up keyboard shortcuts list
- Fixes Better Gifts "Accept All" button not working
- Fixes the tooltip location of droid progress in golem workshop
- Adds commas to numbers on the scoreboard and when hovering over your rank on the scoreboard it will show what page that is
- Updates keyboard shortcuts to be customizable
- Updates Better Journal to not apply changes to the Stuck Snowball journal entry
- Fixes size of bait and outline in Marketplace for Image Upscaling
- Adds fancy journal styles for title changes entries
- Attempts to fix Better King's Reward not starting the puzzle for you
- Updates Image Upscaling to not run upscaling multiple times at once
- Adds minor GWH size/positioning changes
- Updates the GWH warning to be more visible
- Hiues the text and update the color for the completed golem progress track
- When clicking on the golem rewards quest progress bar your golems will now dance!
- Add more styles for Better Item View
- Adds more styles for Better Shops
- Adds more styles for Better Tournaments
- Adds more styles for Better Maps
- Adds more styles for Better UI
- Fixes inbox close button positioning
- Adds Festive Spirit to Travel Reminders in Better Travel
- Adds Location Favorites to Better Travel
- Adds Back to Previous Location to Better Travel
- Fixes armed item quantity display in dark mode
- Adds styles for tsitu's mapping userscript
- Adds minor styles for Journal Historian userscript
- Adds a banner above journal on new major updates
- Updates King's Calibrator text changes to only run when needed
- Adds more dark mode tweaks, fixes, and changes
- Fixes background color of Hover profiles not showing
- Fixes 'Open all but one' functionality
- Fixes the display of checkmarks on map screens
- Correctly shows online status for extra hunter views in better maps
- Add a setting for better inventory to toggle between full and half width
- Removes blank flash while loading, organize modules into a module loader file
- Adds GWH horn to the custom event horn beta feature
- Fixes typo in cheese names in GWH maps
- Fixes map group categories for GWH maps

## Version 0.25.2

- Fixes update notification colors for dark mode
- Removes snowball showdown changes
- Fixes dark mode styles for glazy mouse
- Updates camp armed items to be the correct bg size
- Fixes golem scarf position on golem preview window
- Fixes golem overlapping destination tab
- Moves ← → part buttons to the side to account for the golem
- Fixes golem overlapping text on golem loot popup
- Fixes golem loot popup being right at the top of the page
- Only shows correct type of gifts in the gift switcher
- Fixes scroll overflow on gift switcher
- Sets the sidebar gift scroll to only be full height when Taller Windows is enabled

## Version 0.25.1

- Removes input updates from text → number, as it broke the marketplace buy/sell functionality when clicking on amounts
- Fixes droid button colors in Golem Workshop
- Fixes Snowball Showdown not being playable
- Fixes images being scaled incorrectly on inventory pages
- Fixes LGS reminder defaulting to enabled
- Fixes text color for Glazy mouse catches when in dark mode
- Show update notifications for last minor version when the current version is a patch version

## Version 0.25.0

- Updates Image Upscaling to use a new algorithm with better performance and memory usage.
- Updates Better Gifts to not cause errors or miss sending/accepting the total number of gifts.
- Adds Great Winter Hunt styles.
- Adds feature flag for event horns.
- Adds Naughty and Nice maps to the sorted tab.
- Adds event locations to the Better Travel quick travel dropdown.
- Adds a 'Delayed Tooltips' feature to delay the display of tooltips.
- Adds a 'Show Spoiler' button to the Advent Calendar.
- Adds Bountiful Beanstalk HUD styles.
- Adds Foreword Farm HUD styles.
- Adds Table of Contents HUD styles.
- Adds Prologue Pond HUD styles, including animations for the boat and scattered chum.
- Adds options to hide/show boat upgrades in Prologue Pond.
- Adds new styles for the King's Calibrator
- Increases size of the input field in convertible item views.
- Updates Adblock to include a few more ads.
- Updates Gilded Charm journal entry styles.
- Updates Folklore Forest journal entry styles.
- Updates the Inbox styles.
- Fixes Metric Units breaking links in journal entries.
- Updates the equipped weapon display in shops.
- Fixes AR and Mouse display issues on Wanted Posters.
- Fixes weapon and base stats in shops and item views.
- Updates the Relic Hunter text in journal entries.
- Moves larger skin images to Better UI.
- Adds an option to Better Marketplace to default to searching all items
- Updates Update Notifications to not be added to inbox if the update was over a week old.
- Fixes additional CC loot journal entry in Folklore Forest.
- Fixes extra display of "•" in journal entries.
- Updates a number of miscellaneous journal entry styles.
- Fixes spacing of success message for Quick Send Supplies.
- Updates marketplace search dropdown to not have borders on the images.
- Updates gift inbox footer "You can send/receive X gifts today" to be two lines.
- Updates the inbox styling and order of menu.
- Makes close buttons more consistent across the site.
- Updates completed map reward styles.
- Adds styling for the MHCT success message to make it less distracting.
- Fixes the arrow color in the inbox when hovering over odd rows.

## Version 0.24.1

- Fixes update notification changelog link
- Bumps AR cache keys to refresh values

## Version 0.24.0

- Adds LGS Duration & Reminder feature
- Adds Metric units feature
- Adds a travel button to the Relic Hunter hint on the map view
- Adds Relic Hunter indicators to the map and simple travel page
- Adds localized tournament times
- Fixes open all but one buttons
- Adds wisdom to mouse views
- Removes empty weakness containers on mice views
- Fixes item view popup showing on all items
- Adds minlucks to mouse page
- Removes crafted image border
- Loads modules async
- Resplits better ui and better inventory options into standalone modules
- Splits required module into separate modules, set to alwaysLoad
- Moves journal privacy back to standalone module
- Moves dev to module folder
- Reorders location dashboard setting
- Adds changelog.md
- Adds debug functionality with a flag
- Removes sample migrated userscript
- Updates styles
- Add docblocks
- Fixes spelling and grammar a bit
- Removes console logs
- Fixes undef error
- Adds minluck generation and data
- Updates mouse image hovers in journal
- Cleans up advanced settings
- Adds error page styling
- Loads error styles from general styles file, improve layout
- Fixes footer height weirdness when no footer is enabled
- Adds body class helpers to utils, add to no footer
- Fixes journal setting styles
- Makes the m400 travel button cursor a pointer
- Cleans up main loading file, adds error message if failed to load, blank page while loading
- Adds setting styles
- Fixes size of raffle inbox new message
- Moves copy ID button to better UI setting
- Adds addMhuiSetting helper
- Adds update notifications
- Adds more styling for item views
- Adds inbox styling
- Adds gift buttons to main gift view, improve styling
- Don't show full stop after team name in hover profile
- Fixes alignment of friend request and accepted buttons in the inbox
- Makes it so the background of the page will always be the same color, rather than switching to white on narrow screens
- Adds better error displays & debugging information
- Updates mouse image hover styles in journal

## Version 0.23.0

- Re-enable halloween cheese arm buttons
- Allow flags to disable required module parts

## Version 0.22.3

- Fixes issues with gift button selecting
- When a King's Reward is available, clicks the claim button to start it
- Fixes selected friends height in gift popup
- Adds more styles

## Version 0.22.2

- Fix frequent gifters not selecting all the friends
- Fix taller windows breaking the map preview

## Version 0.22.1

- Fixes "Select Frequent Gifters" crashing the page
- Fixes default spacing of 15y badge
- Fixes map completion space before the period in journal entries
- Fixes spacing for list of gifts on the gift popup
- Improves sizing of Verified Developer & MH Improved badges on profile pages
- Increases the size of the years played shield and number on profiles
- Increases amount of size for team name on profiles to prevent wrapping some that aren't that long
- Adds styles for collection pages to increase the size of the images
- Moves dark mode support styles to the Better UI module

## Version 0.22.0

- Updates README
- Move Gift Buttons to Better Gifts
- Removes top margin from Larry's Gift claim page
- Fixes daily reward hover scaling
- Fixes Larry's Gift background color
- Sets min-height and width for hunter images on the map
- Removes broken links to mhdb
- Updates keyboard shortcuts to ignore key presses when ctrl is pressed
- Fixes corkboard colors for darkmode
- Fixes map title width blocking elements
- Fixes popup journal spacing
- Removes border from itemview action
- Adds more item view and inventory tweaks
- Fixes the collectibles tab text clipping
- Adds mouse hover transformations
- Updates gift buttons styles
- Adds a 'select frequent gifters' button
- Fixes no sidebar styles
- Adds crowns to mouse stats page
- Add setting for disabling paste hunter ID
- Enable rankup forecaster import/export buttons by default in feature flags
- Moves 'Only open multiple' to Better Inventory
- Adds settings for Better Inventory
- Adds open all but one button functionality
- Fixes Location Catch Stats loading
- Move Catch Stats to Location Catch Stats
- Move King's Reward to Better King's Reward
- Fixes error in checking for gift sending
- Makes cookbook base journal entries behave like other potion entries
- Adds more entries to list of ones needing periods
- Adds halloween to location hud settings toggle
- Adds Halloween styles
- Shortens unstable charm journal text
- Updates journal replacements with halloween changes

## Version 0.21.0

- Fixed map AR errors
- Fixed title shield alignment
- Removed border from upscaled halloween items in book
- Fixed inactive aura transparency

## Version 0.20.0

- Added Halloween map support
- Updated Custom Shield modules to have more options, be more flexible, and make the rank - shields look better
- Added 'No daily reward popup' feature
- Added custom CSS overrides
- Added feature flag overrides
- Added export/import feature for settings
- Added more dark mode styles
- shrink trap stats font size a bit
- Updated the change and reset password forms not wrap text that doesn't need to wrap
- Added new hover animations for FI enemy and airship
- Added a slight zoom to kings crowns hover, fix width
- Fixed price being set incorrectly on the first click of the Best price in the Marketplace
- Made the recommended laby door less bright
- Fixed hover profiles not working in some instances when journal replacements were done

## Version 0.19.0

- Upscale the golden shield image in the header :tada:
- Fixed FI boss progress countdown not showing on island start
- Updated settings page font sizes
- Fixed incorrect display of scoreboard and forum icons in the main navigation
- Updated manifest to explicitly ask for host permissions
- Removed unused background script and omnibox code
- Fixed 'mice can drop' z-index in FI
- Slightly delayed BW activate click from reminder
- Updated the font size in the FI tooltip for completed wardens
- Updated BW reminder to have an image and an activate button
- Updated travel reminders to have images and activate/deactivate buttons
- Updated keyboard shortcuts to not run if ctrl/cmd is pressed
- Added keyboard shortcut: S for Shops
- Updates the better travel alphabetized list width and border
- Hides the label for gold and points on the friends page and expands the width of the map title
- Updated scroll shop to only show one of each type of queso map
- Updated button to correctly use 'DR' instead of 'AR' for scavenger maps
- Fixed 'Show AR' button not working on scav maps
- Added RQCGT map support in the sorted tab
- Updated styles for specific maps
- Added custom shield coloring
- Added indicator of MH Improved developers, contributors, and supporters on their profile pages

## Version 0.18.4

- Adds Location HUD toggle for Zugzwang's Tower

## Version 0.18.3

- Removes event cheeses from the marketplace simplified search exclusion list
- Adds a setting to the gift buttons to toggle whether or not to auto-close the popup
- Adds more darkmode styles
- Adds some emojis to the secret easter egg

## Version 0.18.2

- Fixes travel page not defaulting to simple travel
- Adds export settings button
- Adds user highlighting feature
- Fixes duplicate King's Crowns tab appearing on Hunter Profiles
- Makes the settings page look better

## Version 0.18.1

- Fixes undefined setting error

## Version 0.18.0

- Don't show attraction rates on the mouse popup if there aren't any
- Don't show drop rates on the mouse popup if there aren't any
- Updates font size for MHCT links
- Make the 'you own' in shops look nicer and more clear
- Fixes alignment of kings crown mice
- Fixes issues with better travel settings & correctly defaulting to the tab
- Switches to using helper method to grab settings to ensure they're prefix correctly
- Bumps mh-utils version
- Shrinks puzzle input font size a bit
- Upscales storm cell image
- Fixes the 'send 1 free gifts' typo
- Styles the gift of the day
- Adds a 'select random friends' button for gift sending
- Don't make multiple leave buttons for the M400 helper
- Simplifies travel location option
- Adds general map support and styles cleanup
- Clones the leave map button so it's at the top as well
- Adds error message if no ARs are found on mousepopup, link to MHCT
- Removes broken MHCT link
- Uses the same _mhct target for mhct links to reuse window
- Updates name of localstorage keys to be consistent
- Adds export/import buttons to rankup forecast userscript
- Repositions current floor marker for maps
- Removes weird inventory action button spacing
- Moves away from onPageChange to onNavigate for performance
- Limits the warn on bad crafts overlay checker to not fire constantly
- Adds a slight delay to keyboard shortcuts to attempt to prevent keyboard shortcut mashing and crashing the page
- Fixes charm shortcut key
- Fixes TEM crown styles
- Caches AR values in session storage if there was an error retrieving them or they were empty
- Cleans up and rewriting of AR caching, use of map type, etc
- Supports scavenger maps in generic sorted page
- Removes extra padding in map mouse data dropdown
- Cleans up mice crowns display
- Adds keyboard shortcuts help popup, add more shortcuts
- Switch to listening for the paste shortcut for hunter ID quick navigation
- Adds daily reward and King's Reward styles
- Updates Map subcategory header styles

## Version 0.17.1

- Fixes keyboard shortcuts firing always, even in input fields

## Version 0.17.0

- Adds keyboard shortcuts feature
- Fixes gift buttons setting alignment
- Adds more map styles
- Highlights paragon shrines on sky map
- Allows skipping 'bad' gifts in gift return buttons
- Reverts mapping full height tweak

## Version 0.16.4

- Updates M400 helper
- Underlines quest smash link
- Moves message indicator dot
- Fixes passing parcel display
- Fixes hover profile name color
- Adds BW reminder to Floating Island island start
- Fixes plural invites text
- Makes gift item icon look nicer on gift selector
- Fixes map heights
- Fixes quick send supplies trying to use null thumbnail
- Don't show HUD setting toggles for areas without new HUDs
- Cleans up TEM mice display
- Adds windmill styles
- Aligns quick travel icons
- Adds full stop to unstable charm journal entries
- Fixes TEM power type alignment
- Shows full catch/miss number on mouse view popup
- Makes current iceberg zone show as bold
- Unhides invite manage link on maps

## Version 0.16.3

- Update to new settings markup

## Version 0.16.2

- Adds simple camp toggle to footer
- Fixes Hunters tab showing way too many blocks
- Fixes dark mode styles for map shop
- Fixes journal privacy + hover profiles conflict due to size
- Adds commas to cheese selector numbers
- Makes map goal container full height

## Version 0.16.1

- Adds delete inbox delete button styling
- Fixes consolation prize display
- Fixes header in readme
- Bump up points icon a tiny bit
- Removes opacity on Kings Cart extra costs

## Version 0.16.0

- Adds major mapping improvements
- Fixes Floating Islands fuel quantity button state
- Adds location HUD for Moussu Picchu
- Updates Sunken City HUD
- Adds settings toggles for each location HUD
- Other bugfixes and improvements

## Version 0.15.3

- Fixes mouse stat sorting not showing without a page refresh

## Version 0.15.2

- Fixes dark mode style applying to non-dark mode

## Version 0.15.1

- Fixes mouse stats sorting
- Fixes pinch of annoyance image
- Removes redirect to friend page on search
- Adds better success and error messages for quick send supplies
- Shows and error message for 'Show AR' on a map if rates aren't available

## Version 0.15.0

- Adds mapping toggle ar functionality
- Upscales Floating Islands log button
- Adds more map goodies
- Fixes journal image hover spacing
- Updates adblock to only block MH internal ads
- Updates better travel description
- Makes sorted map work with defined map groups
- Adds mouserip link to kingdom dropdown, add MH Improved github link and mouse.rip link to help menu
- Modifies cheese effect font sizes
- Rounds the corners on the quick travel icons
- Fixes EMP400 charm thumbnail, closes #118
- Updates King's Cart costs
- Removes twttr object fill
- Fixes journal full stop again
- Fixes hover profiles styling and quick send supplies interaction
- Rewrites a bunch of the mapping functionality and improve it
- Fixes title when hovering on mouse locations
- Shows a loading icon when loading the sorted page
- Adds toggle AR button for map
- Updates AR badge display to have more colors and categories
- Removes commented out code
- Slightly simplify styles locations for some changes
- Updates styles id
- Adds cheese selectors to acolyte realm
- Adds +5 to better send supplies
- Removes automatic publish action

## Version 0.14.12

- Removes bigger environment icons
- Fixes typo, updates description

## Version 0.14.11

- Fixes linting errors
- Fixes journal image size to not clip border
- Loads all the high res journal themes
- Forces journal theme selector preview to be the max height so the bottom of the dialog doesnt bounce around
- Adds more Journal style tweaks
- Adds an extra online indicator to the top right of each member on the team journal page
- Hides the label and make the text bigger for team mate setup on journal page
- Hides the expiring prize notice
- Vertically centers the 'update details' button for the team
- Only shows team trophy note on hover
- Styles team corkboard to match hunter and map
- Makes the alpha sort page actually just be on top of the simple travel page
- Adds alpha sort travel tab
- Go to friends page directly when selecting in search
- Removes friend profile redirect
- Updates esbuild for userscript
- Adds zugwangs tower styles
- Forces frox wall percent to be an integer
- Also ignores King's Prize Key in better-item-view mhct data
- Adds changelog to release notes
- Fixes item view image background
- Ignores king's credits in better item view
- Fixes larry tips links

## Version 0.14.10

- Fixes trap skin sizing
- Removes current location from region quick travel locations in travel dropdown

## Version 0.14.9

- Fixes linting errors
- Updates dependencies
- Adds publish workflow

## Version 0.14.8

- Moves recipe tweaks from better-ui to better-inventory
- Adds ME cheese warnings for potions
- Builds sourcemaps for userscript
- Removes testing code
- Updates workflows, adds publish workflow
- Adds linting
- Adds dependabot

## Version 0.14.7

- Fix journal entry image border always being removed
- Bump stormcell font size
- Darken journal entry border color
- Make ssdb journal image bigger
- Don't build css as one entire file to allow toggling modules to correctly work
- When clicking the roll button on the skymap, force a short pause before allowing another click
- Add highlighting to keys during FI SP rolling, increase font size of storm cells and cyclone stones,
- Fix better send supplies sorting

## Version 0.14.6

- Fix not being able to click on airship in Floating Islands
- Add profile+ styles
- Warn on crafting items using ME when its not worth it
- Fix paste taking you to a hunter profile while in an input field
- Finish up send supplies fixes. closes #98, closes #97, closes #96
- Fix better send supplies
- Add quick quantity buttons to send supplies
- Highlight equipped cheese in cheese selectors
- Mark items that have an action with a little dot
- Update dashboard on all requests, not just hard refresh
- Update frift dashboard display
- Update FI dashboard display
- Update bwrift dashboard display
- Update vrift dashboard display
- Add table of contents to dashboard
- Pass cached quests to each dashboard location markup getter
- Load dashboard env images from included environments file
- Move travel tweaks to 'better-travel', add quick travel to region areas in dropdown
- Team name hover fix
- Style tab lock/unlock buttons
- Fix tsitu lock/unlock buttons not showing
- Add margin to the right of journal entries
- Fix full stop in journal.. again?
- Fix bait font weight
- Move tournaments to its own module
- Add tournament member listing on hover
- Actually disable the quick send supplies button after clicking it once

## Version  0.14.5

- Adds more styles
- Cleans up TEM crowns
- Adds event styles
- Updates better maps to add ar to list of unsorted mice, fix consolation prizes
- Updates to a different gold/points approach for journal
- Fixes environment name when too long
- Moves mapper into better maps
- Removes friends scroll to top
- Adds Journal fixes
- Sets pb stats
- Shrinks gold and points text
- Adds trap tweaks - pin PB to top and always set its stats correctly
- Styles cleanup, make tem crowns always visible
- Cleans up styles
- Removes unstable mix-blend-mode
- Moves external scripts to src/data
- Adds contributing doc
- Fixes readme headers
- Ignores 29 for markdown linting
- Removes old sample json
- Sorts package.json
- Adds eslint
- Updates userscript build name
- Removes old image upscaling helper script

## Version  0.14.1

- Fixes linting errors

## Version  0.14.0

- Adds feature to paste a hunter id and it will take you to their profile. closes #68
- Ignores chrome charms in mhct data in item view.
- Moves gold and points to little icons
- Updates mhct items in popups to a limit of 15
- Refreshes other peoples hunter profile when viewing location stats
- Fixes up sort button
- Fixes friends issues
- Adds sorting to mouse stats page

## Version  0.13.0

- Minor updates and fixes

## Version  0.12.5

- Adds Gnawnia Rift location HUD styles
- Adds subtabs to mouse menu dropdown
- Adds King's Crowns to mouse page
- Moves adblock to it's own feature module
- Updats Vrift styles
- Updates team invite window styles
- Updates team journal list styles

## Version  0.12.3

- Minor updates and fixes

## Version  0.12.2

- Removes testing and debug calls

## Version  0.12.1

- Fixes firefox ID
- Update mhutils for userscripts
- Fixes marketplace image border radius

## Version  0.12.0

- Fixes kings cart desc heights
- Show/hide aura transition
- Fixes footer border being weird
- Adds Vrift styles
- Fixes spacing for vrift mini journals
- Fixes journal date color
- Moves vrift sim script to its own file
- Adds troll feature
- Updates footer styles
- Update stat bar to show full name on hover for trinket, map, and bait
- Fix larryoffice popup overlay
- Clean up adblock styles
- Updates environment image to be bigger
- Add m400 helper
- Add seasonal garden to Location Dashboard
- Don't show MHCT rates for party charms

## Version  0.11.1

- Adds close button to item popups
- Removes duplicate entry in upscaled image mapping
- Fixes mouse links
- Removes airship image mapping
- Update styles
- Adds full title percent when hovering over progress bar
- Updates Fort Rox journal entries
- Fixes flash of unstyled content for copy ID button
- Updates friend search
- Fixes quick send supplies showing when they don't accept supplies
- Adds Zokor styles

## Version  0.11.0

- Updates journal styles
- Updates Burroughs Rift cheese quantity styles
- Fixes link in mouse view

## Version  0.10.0

- Fixes adblock module always hiding sidebar
- Updates no-sidebars feature
- Cleans up Toxic Spill UI
- Fixes Ember Stone/Root quantity display
- Fixes hunter image size in env list
- Adds consolation prize list to better maps
- Adds Furoma Rift to Dashboard
- Adds Toxic Spill to Dashboard
- Updates styles
- Adds Ultimate Checkmark feature
- Adds Travel Tweaks feature
- Adds Shields feature
- Adds Minluck and Cre feature
- Adds Travel Tweaks feature
- Adds Catch Stats feature
- Adds Journal Privacy feature
- Adds Gift Buttons feature

## Version  0.9.9

- Fixes item stats in popup
- Updates styling
- Adds Better Send Supplies feature
- Move map styles to Better Maps feature
- Updates Burroughs Rift location HUD styles
- Fixes excess scrolls to top on Friends page
- Removes broken M400 helper
- Fixes trap description height
- Fixes marketplace 'you own' overlap
- Removes opacity effect on limit 1 shop items when hovering on them
- Fixes tem bar colors
- Removes marketplace search width changes
- Updates footer to visibly align with the left column rather than both columns
- Aligns arrows for tooltips
- Adds Burroughs Rift misting indicator
- Adds iceberg quantity changes
- Fixes z-index of drill in Iceberg
- Fixes cheese font weight
- Fixes mouse name position
- Fixes bait warning display in Burroughs Rift
- Fixes Sunken City warning always showing

## Version  0.9.8

- Fixes journal replacements not persisting

## Version  0.9.7

- Updates shop styles
- Updates Toxic Spill styles

## Version  0.9.6

- Fixes journal not updating
- Fixes zoom button position
- Fixes progress log loot and bait widths
- Updates styles
- Fixes journal replacements not working
- Adds recipes improvements
- Updates Iceberg styles
- Adds Sunken City styles
- Fixes map avatars
- Fixes tournament hover z-index

## Version  0.9.5

- Minor updates and fixes

## Version  0.9.1

- Minor updates and fixes

## Version  0.9.0

- Minor updates and fixes

## Version  0.7.0

- Minor updates and fixes

## Version  0.0.8

- Minor updates and fixes

## Version  0.0.4

- Adds Burroughs Rift location HUD
- Fixes errors with travel events
- Adds Better Marketplace feature

## Version  0.2.0

- Adds dark mode support
- Adds Zugzwang's Tower to dashboard
- Updates dashboard items
- Updates vrift styles, add some additional UI elements
- Moves SEH styles to Image Upscaling
- Moves non-fixes styles to module
- Moves modules to better names
- Update module descriptions
- Updates styles
- Adds S.S. Huntington IV location HUD
- Adds Forbidden Grove location HUD
- Fixes Labyrinth location HUD
- Adds Quick Filter and Sort feature

## Version 0.0.1

- Initial release
