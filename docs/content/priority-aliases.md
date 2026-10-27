# Priority aliases (slang-first seed)

Canonical list for MVP content seeding and homepage/search chips.
PRD: [§6](../PRD.md#6-content-model-payload-cms), [§5.1](../PRD.md#51-homepage).

**Rules:**

- Add terms people actually hear at the συνεργείο before filling categories evenly.
- `chip: true` — show on homepage and search empty state (target **6–10** at launch).
- Multiple `part_slug` values — search disambiguation (grouped rows).
- Reciprocal `relatedParts` required when alias overlaps.
- **Target register: mainland Standard Modern Greek (ΚΝΕ).** Exclude Cypriot dialect variants entirely (e.g. στόπερ, ριμς, ραδιατέρ — ELETO Cypriot-terminology paper) from aliases and seeds in all phases, not just v1.
- Sources for term evidence are tiered; see PRD [§12](../PRD.md#12-risks--open-questions).

| term                        | part_slug(s)                                                 | chip | notes          |
| --------------------------- | ------------------------------------------------------------ | ---- | -------------- |
| μπουζί                      | mpouzi                                                       | yes  |                |
| τακάκια                     | takakia-frenon                                               | yes  |                |
| δίσκος                      | diskos-frenou, diskos-symplekti                              | yes  | disambiguation |
| ψαλίδι                      | psalidi-yalokatharistira, psalidi-anartisis                  | yes  | disambiguation |
| μπαταρία                    | mpataria                                                     | yes  |                |
| αμορτισέρ                   | amortiser                                                    | yes  |                |
| φίλτρο                      | filtro-aeros, filtro-ladiou, filtro-venzinis, filtro-kabinas | yes  | disambiguation |
| μίζα                        | miza                                                         | yes  |                |
| φίλτρο αέρα                 | filtro-aeros                                                 | no   |                |
| φίλτρο λαδιού               | filtro-ladiou                                                | no   |                |
| φίλτρο βενζίνης             | filtro-venzinis                                              | no   |                |
| φίλτρο καμπίνας             | filtro-kabinas                                               | no   |                |
| ιμάντας κινητήρα            | imantas-kinitira                                             | no   |                |
| ιμάντας χρονισμού           | imantas-xronismou                                            | no   |                |
| αντλία νερού                | antlia-nerou                                                 | no   |                |
| ψυγείο νερού                | psygeio-nerou                                                | no   |                |
| θερμοστάτης                 | thermostatis                                                 | no   |                |
| βαλβιδίνη                   | valvidini                                                    | no   |                |
| πολλαπλασιαστής             | pollaplasiastis                                              | no   |                |
| υγρό φρένων                 | ugro-frenon                                                  | no   |                |
| αεροφρένα                   | aerofrena                                                    | no   |                |
| δαγκάνα                     | dagkana-frenon                                               | no   |                |
| κύριος κύλινδρος φρένων     | kyrios-kylindros-frenon                                      | no   |                |
| δευτερεύων κύλινδρος φρένων | deuterevontas-kylindros-frenon                               | no   |                |
| χειρόφρενο                  | freno-cheri                                                  | no   |                |
| ελατήριο                    | elatirio                                                     | no   |                |
| ακρόμπαρλο                  | akromparalo                                                  | no   |                |
| ρουλεμάν τροχού             | rouleman-trohou                                              | no   |                |
| ψαλιδιά                     | psalidi-anartisis                                            | no   |                |
| άξονας τιμονιού             | axonas-timoniou                                              | no   |                |
| δυναμό                      | dynamo                                                       | no   |                |
| φανάρι εμπρός               | fanari-empros                                                | no   |                |
| φανάρι πίσω                 | fanari-piso                                                  | no   |                |
| λαμπτήρας                   | lamptiras                                                    | no   |                |
| ασφάλειες                   | asfaleies                                                    | no   |                |
| εξάτμιση                    | exatmisi                                                     | no   |                |
| σιλενσιέρ                   | silencer                                                     | no   |                |
| καταλύτης                   | katalytis                                                    | no   |                |
| λαιμός εξάτμισης            | laimos-exatmisis                                             | no   |                |
| συμπλέκτης                  | symplektis                                                   | no   |                |
| σασμάν                      | sasman                                                       | no   |                |
| ημιαξόνιο                   | imiaxonia                                                    | no   |                |
| καρντάν                     | kardani                                                      | no   |                |
| διακόπτης παραθύρων         | diakoptis-parathiron                                         | no   |                |
| κλειδαριά πόρτας            | kleidaria-portas                                             | no   |                |
| καθρέπτης εμπρός            | kathreptis-empros                                            | no   |                |
| καθρέπτης πίσω              | kathreptis-piso                                              | no   |                |
| προφυλακτήρας               | profylaktiras                                                | no   |                |
| συμπιεστής κλιματισμού      | kompreser-klimatismou                                        | no   |                |
| βεντιλατέρ κλιματισμού      | ventilater-klimatismou                                       | no   |                |

_Target ~50 parts; fix slug typos to match `seed/` (ASCII transliteration)._
