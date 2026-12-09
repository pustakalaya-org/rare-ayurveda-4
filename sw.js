/* Pustakālaya: web edition. Service worker (offline reading).
 *
 * Written into the site root by tools/site_hooks.py after every `mkdocs build`; the version below is a hash
 * of the built site, so each deploy installs a new worker and replaces the old caches.
 *
 *   pages (.html)                      the copy cached since this deploy first (the caches are per deploy, so it
 *                                      is current); otherwise network first, cached copy when offline or slow
 *   search index                       cache first (per deploy); fetched only when the reader first searches.
 *                                      A page of a book gets that book's index (<book>/search.json), the
 *                                      shelf and the other pages the titles of the whole library
 *   images, styles, scripts, fonts     cache first
 *   Google Fonts, MathJax (CDN)        kept after first use, so fonts and mathematics work offline
 *   volumes kept for offline reading   the "bjp-offline" cache, filled by assets/app.js; kept across deploys
 *   videos (.mp4, .webm, ...)          from the kept volume when there is one (answering range requests, which players make),
 *                                      otherwise straight from the network
 *   linked books (assets/remote.js)    the text of a chapter from the source's API: network first; the copy kept for
 *                                      offline reading ("pk-remote-kept", kept across deploys) or read lately when
 *                                      offline or slow. Their pictures: the kept copy first, otherwise the network
 */
"use strict";

var VERSION = "68844ba387dd";
var SHELL = ["index.html", "books.html", "about.html", "install.html", "publish.html", "offline.html", "sitemap.xml", "manifest.webmanifest", "library.json", "subjects/agriculture.html", "subjects/algebra-geometry.html", "subjects/anthropology.html", "subjects/architecture.html", "subjects/arts.html", "subjects/astronomy.html", "subjects/biography.html", "subjects/chemistry.html", "subjects/childrens-books.html", "subjects/crafts.html", "subjects/earth-environment.html", "subjects/economics.html", "subjects/education.html", "subjects/engineering.html", "subjects/epics.html", "subjects/geography.html", "subjects/history-of-education.html", "subjects/history-of-science.html", "subjects/history.html", "subjects/iks-arts.html", "subjects/iks-ayurveda.html", "subjects/iks-darsana.html", "subjects/iks-ganita.html", "subjects/iks-itihasa.html", "subjects/iks-kavya.html", "subjects/iks-mind.html", "subjects/iks-polity.html", "subjects/iks-sabda.html", "subjects/iks-science.html", "subjects/iks-traditions.html", "subjects/iks-veda.html", "subjects/iks-yoga.html", "subjects/iks.html", "subjects/index.html", "subjects/indian-history.html", "subjects/indian-languages.html", "subjects/language-literature.html", "subjects/languages.html", "subjects/law-polity.html", "subjects/literature.html", "subjects/mathematics.html", "subjects/medicine.html", "subjects/metallurgy.html", "subjects/military-history.html", "subjects/music-performance.html", "subjects/philosophy-religion.html", "subjects/philosophy.html", "subjects/poetry.html", "subjects/psychology.html", "subjects/religion.html", "subjects/sacred-texts.html", "subjects/sanskrit.html", "subjects/science.html", "subjects/social-sciences.html", "subjects/society-culture.html", "subjects/trade.html", "subjects/traditional-medicine.html", "subjects/visual-arts.html", "subjects/yoga.html", "assets/app.css", "assets/app.js", "assets/extra.css", "assets/icons/apple-touch-icon.png", "assets/icons/favicon-32.png", "assets/icons/favicon.svg", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/logo.svg", "assets/icons/maskable-512.png", "assets/images/favicon.png", "assets/javascripts/bundle.d7400e89.min.js", "assets/javascripts/workers/search.2c215733.min.js", "assets/library-data.js", "assets/mathjax.js", "assets/quiz.css", "assets/quiz.js", "assets/reader.css", "assets/reader.js", "assets/remote.css", "assets/remote.js", "assets/scans.css", "assets/scans.js", "assets/slides-deck.js", "assets/slides.css", "assets/slides.js", "assets/speak.css", "assets/speak.js", "assets/stylesheets/main.ec1eaa64.min.css", "assets/stylesheets/palette.ab4e12ef.min.css", "assets/theme.css", "assets/vendor/fonts/noto-serif-devanagari-400.woff2", "assets/vendor/fonts/noto-serif-devanagari-700.woff2", "assets/vendor/fonts/noto-serif-devanagari.OFL.txt", "assets/viz-kit.js", "assets/viz.css", "assets/viz.js"];
var BOOKS = ["rare-ayurveda-4/lib-a-review-on-the-plant-secondary-metabolites-with-special-context-w-text", "rare-ayurveda-4/lib-ayurveda-meets-mathematics-pre-service-teachers-path-to-appreciati-text", "rare-ayurveda-4/lib-chemo-profiling-and-in-vitro-antioxidant-anti-inflammatory-activit-text", "rare-ayurveda-4/lib-designing-an-ai-agent-for-translating-scientific-plant-names-to-in-text", "rare-ayurveda-4/lib-reconciling-traditional-indian-knowledge-with-technological-advanc-text", "rare-ayurveda-4/lib-sgng-10647-critical-analysis-of-lakshana-and-parihara-of-manorogas-text", "rare-ayurveda-4/lib-sgng-19483-to-study-the-effect-of-certain-ayurvedic-formulations-u-text", "rare-ayurveda-4/lib-sgng-7013-a-study-on-promotive-properties-of-milk-prepared-with-se-text", "rare-ayurveda-4/lib-sgng-7686-sushruta-medical-contribution-in-ancient-india-a-histori-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1000079-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1000283-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1000589-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1000760-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1001038-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1001489-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1001585-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1001802-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1001946-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1002076-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1002584-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1002663-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1002762-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1002818-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1002924-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1003036-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1025179-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1025256-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1025317-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1025566-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026042-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026223-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026326-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026524-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026527-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026569-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026573-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026745-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026874-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1026946-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1027976-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028083-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028241-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028463-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028557-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028558-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028567-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028571-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028724-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1028766-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1029082-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1029162-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1029193-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1075538-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1075705-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1076132-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100164-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100169-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100187-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100228-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100232-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100266-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100775-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1100807-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1101054-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1101538-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1101764-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1101828-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1125229-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1200092-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1200678-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1200927-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1201177-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1201220-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1201249-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1201414-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1201658-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1201793-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1225375-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1226825-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1226828-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1227267-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1227352-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1227546-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1227604-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1250056-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1250628-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1250691-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1250748-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1250779-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1252186-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1275925-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1276280-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1277488-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1277541-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1300153-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1300188-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1301502-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1301565-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1301791-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1302234-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1302302-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1302401-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1302412-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1302656-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1302791-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1302948-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303100-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303430-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303455-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303529-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303607-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303623-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303828-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1303913-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304036-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304389-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304398-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304400-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304665-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304667-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304669-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304694-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1304886-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1305181-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1305813-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1305814-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1305885-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1325045-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1327668-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1675142-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1700122-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1725152-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1800051-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1800097-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1800099-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1825046-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1825074-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1850149-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1875025-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1875136-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1900116-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1900160-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1925107-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1950031-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1950159-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-1975028-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-2025107-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-2050087-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-2075120-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-2150027-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-2150109-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-875805-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-901614-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-926701-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-950166-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-950354-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-950685-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-950924-text", "rare-ayurveda-4/lib-keralalegislativeassembly-proceedings-951158-text", "rare-ayurveda-4/lib-ashtangahridayamsareeranidanasthanamuluvol3-text", "rare-ayurveda-4/lib-dli-jzy9lup2kzl6tuxglzqdjzi7k0iy-text", "rare-ayurveda-4/lib-1-ashtanga-hrudayam-vol-1-tamil-text", "rare-ayurveda-4/lib-ayurvedamahodadhiannapanavidhi-text", "rare-ayurveda-4/lib-charakasamhitasutrasthanamvol1-text", "rare-ayurveda-4/lib-ashtanga-hridaya-of-vagbhata-text", "rare-ayurveda-4/lib-charakasamhithanidanasthanam-text", "rare-ayurveda-4/lib-englishtranslati01susruoft-text", "rare-ayurveda-4/lib-englishtranslati03susruoft-text", "rare-ayurveda-4/lib-paper-doi-10-1038-001234a0-text", "rare-ayurveda-4/lib-paper-doi-10-1038-068051a0-text", "rare-ayurveda-4/lib-paper-doi-10-1038-107058a0-text", "rare-ayurveda-4/lib-daksinabharatamu00gopasher-text", "rare-ayurveda-4/lib-bibliothecaindi01benggoog-text", "rare-ayurveda-4/lib-ayurvedamgashaly018333mbp-text", "rare-ayurveda-4/lib-dakshinabharatha019162mbp-text", "rare-ayurveda-4/lib-in-ernet-dli-2015-272475-text", "rare-ayurveda-4/lib-20240906104316-c-24-11-1-text", "rare-ayurveda-4/lib-20240917145140-c-24-12-1-text", "rare-ayurveda-4/lib-ayurvedic-health-advisor-text", "rare-ayurveda-4/lib-4-20220917-20220917-0745-text", "rare-ayurveda-4/lib-astangasangraha1913-1924-text", "rare-ayurveda-4/lib-englishtranslati03susr-text", "rare-ayurveda-4/lib-20220917-20220917-0703-text", "rare-ayurveda-4/lib-20220917-20220917-0732-text", "rare-ayurveda-4/lib-20220918-20220918-1808-text", "rare-ayurveda-4/lib-20260811-20260811-1934-text", "rare-ayurveda-4/lib-20260811-20260811-1940-text", "rare-ayurveda-4/lib-20260811-20260811-1947-text", "rare-ayurveda-4/lib-dli-rmrl-000019-images-text", "rare-ayurveda-4/lib-dli-rmrl-000020-images-text", "rare-ayurveda-4/lib-dli-rmrl-000021-images-text", "rare-ayurveda-4/lib-dli-rmrl-000024-images-text", "rare-ayurveda-4/lib-dli-rmrl-000028-images-text", "rare-ayurveda-4/lib-dli-rmrl-000031-images-text", "rare-ayurveda-4/lib-dli-rmrl-000057-images-text", "rare-ayurveda-4/lib-dli-rmrl-000448-images-text", "rare-ayurveda-4/lib-dli-bengal-10689-2529-text", "rare-ayurveda-4/lib-dli-bengal-10689-3279-text", "rare-ayurveda-4/lib-in-gov-ignca-20611-text", "rare-ayurveda-4/lib-charakasamhitavol4-text", "rare-ayurveda-4/lib-dli-ministry-09889-text", "rare-ayurveda-4/lib-dli-ministry-27823-text", "rare-ayurveda-4/lib-dli-ministry-27824-text", "rare-ayurveda-4/lib-dli-ministry-28599-text", "rare-ayurveda-4/lib-dli-ministry-30126-text", "rare-ayurveda-4/lib-dli-ministry-30507-text", "rare-ayurveda-4/lib-dli-ministry-31135-text", "rare-ayurveda-4/lib-in-gov-ignca-3190-text", "rare-ayurveda-4/lib-ayurveda018331mbp-text", "rare-ayurveda-4/lib-bhayashajakalpamu-text", "rare-ayurveda-4/lib-dli-ernet-240387-text", "rare-ayurveda-4/lib-dli-ernet-287250-text", "rare-ayurveda-4/lib-dli-ernet-416002-text", "rare-ayurveda-4/lib-dli-ernet-434251-text", "rare-ayurveda-4/lib-dli-ernet-434530-text", "rare-ayurveda-4/lib-dli-ernet-437258-text", "rare-ayurveda-4/lib-dli-ernet-437816-text", "rare-ayurveda-4/lib-dli-ernet-437817-text", "rare-ayurveda-4/lib-dli-ernet-437833-text", "rare-ayurveda-4/lib-dli-ernet-437888-text", "rare-ayurveda-4/lib-dli-ernet-437892-text", "rare-ayurveda-4/lib-dli-ernet-437909-text", "rare-ayurveda-4/lib-dli-ernet-438534-text", "rare-ayurveda-4/lib-dli-ernet-438742-text", "rare-ayurveda-4/lib-dli-ernet-438819-text", "rare-ayurveda-4/lib-dli-ernet-438831-text", "rare-ayurveda-4/lib-dli-ernet-438832-text", "rare-ayurveda-4/lib-dli-ernet-439040-text", "rare-ayurveda-4/lib-dli-ernet-439072-text", "rare-ayurveda-4/lib-dli-ernet-439639-text", "rare-ayurveda-4/lib-dli-ernet-440282-text", "rare-ayurveda-4/lib-dli-ernet-476555-text", "rare-ayurveda-4/lib-dli-ernet-476621-text", "rare-ayurveda-4/lib-dli-rmrl-000018-text", "rare-ayurveda-4/lib-dli-rmrl-000124-text", "rare-ayurveda-4/lib-dli-rmrl-000168-text", "rare-ayurveda-4/lib-dli-rmrl-000319-text", "rare-ayurveda-4/lib-dli-rmrl-000337-text", "rare-ayurveda-4/lib-dli-rmrl-000443-text", "rare-ayurveda-4/lib-27-21931-ijict-text", "rare-ayurveda-4/lib-7682-20240806-text", "rare-ayurveda-4/lib-dli-csl-6361-text", "rare-ayurveda-4/lib-ic-2544765-text", "rare-ayurveda-4/lib-ic-2547282-text", "rare-ayurveda-4/lib-ic-2547987-text", "rare-ayurveda-4/lib-ic-2544662-text", "rare-ayurveda-4/lib-ic-2562072-text", "rare-ayurveda-4/lib-ic-2684154-text", "rare-ayurveda-4/lib-ic-2685279-text", "rare-ayurveda-4/lib-ic-3080748-text", "rare-ayurveda-4/lib-ic-3080750-text", "rare-ayurveda-4/lib-ic-3080751-text", "rare-ayurveda-4/lib-ic-3080985-text", "rare-ayurveda-4/lib-ic-3080995-text", "rare-ayurveda-4/lib-ic-3081122-text", "rare-ayurveda-4/lib-ic-3081858-text", "rare-ayurveda-4/lib-ic-3092582-text", "rare-ayurveda-4/lib-ic-3092624-text", "rare-ayurveda-4/lib-ic-3092643-text", "rare-ayurveda-4/lib-caraka1941-text", "rare-ayurveda-4/lib-b24400348-text", "rare-ayurveda-4/lib-b24757160-text", "rare-ayurveda-4/lib-b24764413-text", "rare-ayurveda-4/lib-b24916481-text", "rare-ayurveda-4/lib-b24916493-text", "rare-ayurveda-4/lib-b28040648-text", "rare-ayurveda-4/lib-b28043881-text", "rare-ayurveda-4/lib-ic-236755-text", "rare-ayurveda-4/lib-ic-236866-text", "rare-ayurveda-4/lib-ic-237024-text", "rare-ayurveda-4/lib-ic-237455-text", "rare-ayurveda-4/lib-ic-237812-text", "rare-ayurveda-4/lib-b21044727-text", "rare-ayurveda-4/lib-b21077630-text", "rare-ayurveda-4/lib-b21354194-text", "rare-ayurveda-4/lib-b2135604x-text", "rare-ayurveda-4/lib-b21363365-text", "rare-ayurveda-4/lib-b21364709-text", "rare-ayurveda-4/lib-b21456203-text", "rare-ayurveda-4/lib-b21639541-text", "rare-ayurveda-4/lib-b22272914-text", "rare-ayurveda-4/lib-b22272999-text", "rare-ayurveda-4/lib-b22294351-text", "rare-ayurveda-4/lib-b22321457-text", "rare-ayurveda-4/lib-b22337866-text", "rare-ayurveda-4/lib-b22375235-text", "rare-ayurveda-4/lib-b22383384-text", "rare-ayurveda-4/lib-b22394394-text", "rare-ayurveda-4/lib-b2241664x-text", "rare-ayurveda-4/lib-b22420125-text", "rare-ayurveda-4/lib-b24398366-text", "rare-ayurveda-4/lib-b28269718-text", "rare-ayurveda-4/lib-b28270691-text", "rare-ayurveda-4/lib-ic-236627-text", "rare-ayurveda-4/lib-ic-237802-text", "rare-ayurveda-4/lib-ic-241915-text", "rare-ayurveda-4/lib-ic-242330-text", "rare-ayurveda-4/lib-ic-242437-text", "rare-ayurveda-4/lib-b30094604-text", "rare-ayurveda-4/lib-55635-text"];                           // the books' folders, longest first
var OTHER_SHELVES = [];                 // the folders of the library's other shelves inside this scope (their own workers)

var SCOPE = self.registration.scope;               // the site root, ending in "/"
var SCOPE_PATH = new URL(SCOPE).pathname;
var PRE = "bjp-";
// a site in a subfolder of its host (https://host/reserve/) names its own caches, so that two sites of one host
// never delete each other's caches when a new edition activates
var TAG = SCOPE_PATH === "/" ? "" : SCOPE_PATH.replace(/^\/+|\/+$/g, "").replace(/[^a-z0-9]+/gi, "-") + "-";
var SHELL_CACHE = PRE + TAG + "shell-" + VERSION;
var PAGES_CACHE = PRE + TAG + "pages-" + VERSION;
var STATIC_CACHE = PRE + TAG + "static-" + VERSION;
var OWN_CACHE = new RegExp("^" + PRE + TAG + "(?:shell|pages|static)-");
var EXT_CACHE = PRE + "ext";                         // fonts and MathJax: versioned URLs, kept across deploys
var KEEP_CACHE = PRE + "offline";                    // volumes kept for offline reading
var MAX_PAGES = 160, MAX_STATIC = 400, MAX_EXT = 160;
var SLOW_MS = 3500;                                  // after this, a cached page is shown while the network catches up
var STATIC_RE = /\.(css|js|mjs|json|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|webmanifest|xml|txt)$/i;
var MATHJAX = "https://cdn.jsdelivr.net/npm/mathjax@";
var REMOTE_KEPT = "pk-remote-kept";                  // linked books kept for offline reading (written by assets/remote.js)
var REMOTE_CACHE = "pk-remote-recent", MAX_REMOTE = 80;   // the chapters of linked books read lately
var REMOTE_API = /^https:\/\/(?:[a-z-]+\.(?:wikibooks|wikisource)\.org\/w\/api\.php\?|raw\.githubusercontent\.com\/standardebooks\/[^?#]+\.xhtml$)/;
var REMOTE_IMG = /^https:\/\/(?:(?:upload|thumb)\.wikimedia\.org\/|raw\.githubusercontent\.com\/standardebooks\/[^?#]+\.(?:png|jpe?g|gif|svg|webp)$)/;

/* ------------------------------------------------------------------ install and activate */
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(SHELL_CACHE).then(function (cache) {
    return Promise.all(SHELL.map(function (p) {
      var url = SCOPE + p;
      return fetch(new Request(url, { cache: "reload", credentials: "same-origin" })).then(function (res) {
        if (!res.ok) throw new Error("precache " + p + ": " + res.status);
        return cache.put(url, res);
      });
    }));
  }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return OWN_CACHE.test(k) && k.slice(-VERSION.length - 1) !== "-" + VERSION;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("message", function (event) {
  var d = event.data || {};
  if (d.type === "skip-waiting") self.skipWaiting();
  else if (d.type === "version" && event.source) event.source.postMessage({ type: "version", version: VERSION });
});

/* ------------------------------------------------------------------ helpers */
function matchIn(req, names, opts) {
  var i = 0;
  function next() {
    if (i >= names.length) return Promise.resolve(undefined);
    var name = names[i++];
    return caches.open(name).then(function (c) { return c.match(req, opts); }).then(function (r) { return r || next(); });
  }
  return next();
}

function trim(name, max) {
  return caches.open(name).then(function (c) {
    return c.keys().then(function (keys) {
      var extra = keys.length - max, ps = [];
      for (var i = 0; i < extra; i++) ps.push(c.delete(keys[i]));
      return Promise.all(ps);
    });
  });
}

function usable(res) { return res && (res.ok || res.type === "opaque"); }

/* the address under which a page is cached: no query, "…/" stored as "…/index.html" */
function pageKey(url) {
  var p = url.pathname;
  if (p.charAt(p.length - 1) === "/") p += "index.html";
  return url.origin + p;
}

function isPage(rel) {
  return rel === "" || /\/$/.test(rel) || /\.html$/i.test(rel);
}

/* ------------------------------------------------------------------ strategies */
function pageResponse(event, req, url) {
  var key = pageKey(url);
  return caches.open(PAGES_CACHE).then(function (c) { return c.match(key, { ignoreSearch: true }); }).then(function (hit) {
    return hit || pageFromNetwork(event, req, url, key);
  }, function () { return pageFromNetwork(event, req, url, key); });
}

function pageFromNetwork(event, req, url, key) {
  var cached = function () { return matchIn(key, [PAGES_CACHE, KEEP_CACHE, SHELL_CACHE], { ignoreSearch: true }); };
  var net = fetch(req);
  // the copy is stored in the background (the event is kept alive until it is written)
  event.waitUntil(net.then(function (res) {
    if (!(res && res.ok && res.type === "basic" && !res.redirected)) return null;
    var a = res.clone(), b = res.clone();
    return Promise.all([
      caches.open(PAGES_CACHE).then(function (c) { return c.put(key, a); }).then(function () { return trim(PAGES_CACHE, MAX_PAGES); }),
      // a page of a kept volume is refreshed in place
      caches.open(KEEP_CACHE).then(function (c) { return c.match(key).then(function (old) { return old ? c.put(key, b) : null; }); })
    ]);
  }).catch(function () { /* offline or storage full */ }));
  return new Promise(function (resolve) {
    var done = false;
    function finish(r) { if (!done) { done = true; resolve(r); } }
    var timer = setTimeout(function () {
      cached().then(function (r) { if (r) finish(r); });
    }, SLOW_MS);
    net.then(function (res) { clearTimeout(timer); finish(res); }, function () {
      clearTimeout(timer);
      cached().then(function (r) { finish(r || fallback(req, url)); });
    });
  });
}

/* not cached and no network: a full page load goes to the offline page; a page fetched by script fails,
   so that the theme falls back to a full page load (which then lands on the offline page) */
function fallback(req, url) {
  if (req.mode === "navigate") {
    var rel = url.pathname.indexOf(SCOPE_PATH) === 0 ? url.pathname.slice(SCOPE_PATH.length) : "";
    return Response.redirect(SCOPE + "offline.html" + (rel ? "?from=" + encodeURIComponent(rel) : ""), 302);
  }
  return Response.error();
}

function cacheFirst(event, req, store, max) {
  // the site's own style sheets and scripts are linked as assets/x.css?v=<content mark>: the copy of this edition is
  // kept under the plain name (the caches are those of this edition only)
  var own = new URL(req.url).origin === self.location.origin;
  return matchIn(req, [SHELL_CACHE, STATIC_CACHE, KEEP_CACHE, EXT_CACHE], own ? { ignoreSearch: true } : undefined).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (usable(res)) {
        var copy = res.clone();
        event.waitUntil(caches.open(store).then(function (c) { return c.put(req, copy); })
          .then(function () { return trim(store, max); }).catch(function () { /* ignore */ }));
      }
      return res;
    });
  });
}

function networkFirst(event, req, store) {
  return fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      event.waitUntil(caches.open(store).then(function (c) { return c.put(req, copy); }).catch(function () { /* ignore */ }));
    }
    return res;
  }, function () {
    return matchIn(req, [store, SHELL_CACHE, STATIC_CACHE], { ignoreSearch: true }).then(function (r) { return r || Response.error(); });
  });
}

function staleWhileRevalidate(event, req, store) {
  var net = fetch(req);
  event.waitUntil(net.then(function (res) {
    if (!usable(res)) return null;
    return caches.open(store).then(function (c) { return c.put(req, res.clone()); });
  }).catch(function () { /* offline: a cached copy is used */ }));
  return caches.open(store).then(function (c) { return c.match(req); }).then(function (hit) {
    return hit || net.then(function (res) { return res.clone(); }, function () { return Response.error(); });
  });
}

/* the search index for the page that asks for it: its book's, or the titles of the library */
function searchIndex(event, req) {
  var page = "";
  try {
    var ref = new URL(req.referrer);
    if (ref.origin === self.location.origin && ref.pathname.indexOf(SCOPE_PATH) === 0) page = ref.pathname.slice(SCOPE_PATH.length);
  } catch (e) { page = ""; }
  var book = null;
  for (var i = 0; i < BOOKS.length; i++) {
    if (page.indexOf(BOOKS[i] + "/") === 0) { book = BOOKS[i]; break; }
  }
  var url = SCOPE + (book ? book + "/search.json" : "search/titles.json");
  return cacheFirst(event, new Request(url, { credentials: "same-origin" }), STATIC_CACHE, MAX_STATIC);
}

/* a video of a kept volume: players ask for byte ranges, which a cached whole file must answer with 206 */
var MEDIA_RE = /\.(mp4|m4v|webm|ogv)$/i;
function mediaResponse(event, req) {
  var range = req.headers.get("range");
  return matchIn(req.url, [KEEP_CACHE, STATIC_CACHE], { ignoreSearch: true }).then(function (hit) {
    if (!hit) return fetch(req);
    if (!range) return hit;
    return hit.arrayBuffer().then(function (buf) {
      var m = /bytes=(\d*)-(\d*)/.exec(range), size = buf.byteLength;
      var start = m && m[1] !== "" ? parseInt(m[1], 10) : 0;
      var end = m && m[2] !== "" ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
      if (m && m[1] === "" && m[2] !== "") { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
      if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
      return new Response(buf.slice(start, end + 1), { status: 206, statusText: "Partial Content", headers: {
        "Content-Type": hit.headers.get("Content-Type") || "video/mp4",
        "Content-Range": "bytes " + start + "-" + end + "/" + size,
        "Content-Length": String(end - start + 1)
      } });
    });
  }, function () { return fetch(req); });
}

/* the text of a chapter of a linked book: from the source when it answers in time, else the copy on this device */
function remoteText(event, req) {
  var cached = function () { return matchIn(req.url, [REMOTE_KEPT, REMOTE_CACHE], { ignoreVary: true }); };
  var net = fetch(req);
  event.waitUntil(net.then(function (res) {
    if (!(res && res.ok && res.type !== "opaque")) return null;
    var copy = res.clone();
    return caches.open(REMOTE_CACHE).then(function (c) { return c.put(req.url, copy); }).then(function () { return trim(REMOTE_CACHE, MAX_REMOTE); });
  }).catch(function () { /* offline or storage full */ }));
  return new Promise(function (resolve) {
    var done = false;
    function finish(r) { if (!done) { done = true; resolve(r); } }
    var timer = setTimeout(function () { cached().then(function (r) { if (r) finish(r); }); }, SLOW_MS);
    net.then(function (res) { clearTimeout(timer); finish(res); }, function () {
      clearTimeout(timer);
      cached().then(function (r) { finish(r || Response.error()); });
    });
  });
}

function remoteImage(event, req) {
  return matchIn(req.url, [REMOTE_KEPT], { ignoreVary: true }).then(function (hit) { return hit || fetch(req); }, function () { return fetch(req); });
}

/* ------------------------------------------------------------------ routing */
self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  // "Keep for offline reading" (assets/app.js) stores its own copies: pass its requests straight through
  if (req.headers.get("X-BJP-Keep")) return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;
    for (var s = 0; s < OTHER_SHELVES.length; s++) if (url.pathname.indexOf(OTHER_SHELVES[s]) === 0) return;
    var rel = url.pathname.slice(SCOPE_PATH.length);
    if (rel === "sw.js" || rel.indexOf("livereload") === 0) return;
    if (isPage(rel)) { event.respondWith(pageResponse(event, req, url)); return; }
    if (rel === "search/search_index.json") { event.respondWith(searchIndex(event, req)); return; }
    if (rel.indexOf("search/") === 0) { event.respondWith(cacheFirst(event, req, STATIC_CACHE, MAX_STATIC)); return; }
    if (rel === "library.json" || rel === "sitemap.xml" || rel === "manifest.webmanifest") {
      event.respondWith(networkFirst(event, req, STATIC_CACHE));
      return;
    }
    if (MEDIA_RE.test(rel)) { event.respondWith(mediaResponse(event, req)); return; }
    if (STATIC_RE.test(rel)) event.respondWith(cacheFirst(event, req, STATIC_CACHE, MAX_STATIC));
    return;
  }
  if (REMOTE_API.test(req.url)) { event.respondWith(remoteText(event, req)); return; }
  if (REMOTE_IMG.test(req.url)) { event.respondWith(remoteImage(event, req)); return; }
  if (url.hostname === "fonts.googleapis.com") event.respondWith(staleWhileRevalidate(event, req, EXT_CACHE));
  else if (url.hostname === "fonts.gstatic.com" || req.url.indexOf(MATHJAX) === 0) event.respondWith(cacheFirst(event, req, EXT_CACHE, MAX_EXT));
});
