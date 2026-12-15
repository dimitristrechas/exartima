# Priority aliases (slang-first seed)

Canonical list for slang-first content seeding across all six domains and homepage/search chips.
PRD: [§6](../PRD.md#6-content-model-payload-cms), [§5.1](../PRD.md#51-homepage).

**Rules:**

- Add terms people actually hear at the συνεργείο before filling categories evenly.
- `chip: true` — show on homepage and search empty state (target **6–10** at launch).
- Multiple `part_slug` values — search disambiguation (grouped rows).
- Reciprocal `relatedParts` required when alias overlaps.
- **Target register: mainland Standard Modern Greek (ΚΝΕ).** Exclude Cypriot dialect variants entirely (e.g. στόπερ, ριμς, ραδιατέρ — ELETO Cypriot-terminology paper) from aliases and seeds in all phases, not just v1.
- Sources for term evidence are tiered; see PRD [§12](../PRD.md#12-risks--open-questions).

| term                        | part_slug(s)                                                 | chip | notes                                                                       |
| --------------------------- | ------------------------------------------------------------ | ---- | --------------------------------------------------------------------------- |
| μπουζί                      | mpouzi                                                       | yes  |                                                                             |
| τακάκια                     | takakia-frenon                                               | yes  |                                                                             |
| δίσκος                      | diskos-frenou, diskos-symplekti                              | yes  | disambiguation                                                              |
| ψαλίδι                      | psalidi-yalokatharistira, psalidi-anartisis                  | yes  | disambiguation                                                              |
| μπαταρία                    | mpataria                                                     | yes  |                                                                             |
| αμορτισέρ                   | amortiser                                                    | yes  |                                                                             |
| φίλτρο                      | filtro-aeros, filtro-ladiou, filtro-venzinis, filtro-kabinas | yes  | disambiguation                                                              |
| μίζα                        | miza                                                         | yes  |                                                                             |
| φίλτρο αέρα                 | filtro-aeros                                                 | no   |                                                                             |
| φίλτρο λαδιού               | filtro-ladiou                                                | no   |                                                                             |
| φίλτρο βενζίνης             | filtro-venzinis                                              | no   |                                                                             |
| φίλτρο καμπίνας             | filtro-kabinas                                               | no   |                                                                             |
| ιμάντας κινητήρα            | imantas-kinitira                                             | no   |                                                                             |
| ιμάντας χρονισμού           | imantas-xronismou                                            | no   |                                                                             |
| αντλία νερού                | antlia-nerou                                                 | no   |                                                                             |
| ψυγείο νερού                | psygeio-nerou                                                | no   |                                                                             |
| θερμοστάτης                 | thermostatis                                                 | no   |                                                                             |
| βαλβιδίνη                   | valvidini                                                    | no   |                                                                             |
| πολλαπλασιαστής             | pollaplasiastis                                              | no   |                                                                             |
| υγρό φρένων                 | ugro-frenon                                                  | no   |                                                                             |
| αεροφρένα                   | aerofrena                                                    | no   |                                                                             |
| δαγκάνα                     | dagkana-frenon                                               | no   |                                                                             |
| κύριος κύλινδρος φρένων     | kyrios-kylindros-frenon                                      | no   |                                                                             |
| δευτερεύων κύλινδρος φρένων | deuterevontas-kylindros-frenon                               | no   |                                                                             |
| χειρόφρενο                  | freno-cheri                                                  | no   |                                                                             |
| ελατήριο                    | elatirio                                                     | no   |                                                                             |
| ακρόμπαρλο                  | akromparalo                                                  | no   |                                                                             |
| ρουλεμάν τροχού             | rouleman-trohou                                              | no   |                                                                             |
| ψαλιδιά                     | psalidi-anartisis                                            | no   |                                                                             |
| άξονας τιμονιού             | axonas-timoniou                                              | no   |                                                                             |
| δυναμό                      | dynamo                                                       | no   |                                                                             |
| φανάρι εμπρός               | fanari-empros                                                | no   |                                                                             |
| φανάρι πίσω                 | fanari-piso                                                  | no   |                                                                             |
| λαμπτήρας                   | lamptiras                                                    | no   |                                                                             |
| ασφάλειες                   | asfaleies                                                    | no   |                                                                             |
| εξάτμιση                    | exatmisi                                                     | no   |                                                                             |
| σιλενσιέρ                   | silencer                                                     | no   |                                                                             |
| καταλύτης                   | katalytis                                                    | no   |                                                                             |
| λαιμός εξάτμισης            | laimos-exatmisis                                             | no   |                                                                             |
| χταπόδι                     | pollapli-exatmisis                                           | no   |                                                                             |
| συμπλέκτης                  | symplektis                                                   | no   |                                                                             |
| σασμάν                      | sasman                                                       | no   |                                                                             |
| ημιαξόνιο                   | imiaxonia                                                    | no   |                                                                             |
| καρντάν                     | kardani                                                      | no   |                                                                             |
| διακόπτης παραθύρων         | diakoptis-parathiron                                         | no   |                                                                             |
| κλειδαριά πόρτας            | kleidaria-portas                                             | no   |                                                                             |
| καθρέπτης εμπρός            | kathreptis-empros                                            | no   |                                                                             |
| καθρέπτης πίσω              | kathreptis-piso                                              | no   |                                                                             |
| προφυλακτήρας               | profylaktiras                                                | no   |                                                                             |
| συμπιεστής κλιματισμού      | kompreser-klimatismou                                        | no   |                                                                             |
| βεντιλατέρ κλιματισμού      | ventilater-klimatismou                                       | no   |                                                                             |
| μπεκ                        | mpek                                                         | no   |
| τουρμπίνα                   | tourbina                                                     | no   |
| φλάτζα κεφαλής              | flantza-kefalis                                              | no   |
| τρόμπα βενζίνης             | trompa-venzinis                                              | no   |
| τρόμπα                      | trompa-venzinis                                              | no   |
| ντεπόζιτο                   | depozito                                                     | no   |
| εγκέφαλος                   | egkefalos                                                    | no   |
| μπουζοκαλώδια               | mpouzokalodia                                                | no   |
| αισθητήρας λάμδα            | aisthitiras-lamda                                            | no   |
| βαλβίδα EGR                 | valvida-egr                                                  | no   |
| κολάρο                      | kolaro                                                       | no   |
| κρεμαγιέρα                  | kremagiera                                                   | no   |
| αντλία τιμονιού             | antlia-timoniou                                              | no   |
| ζάντα                       | zanta                                                        | no   |
| λάστιχο                     | lastixo                                                      | no   |
| μπαλάκι                     | balaki                                                       | no   |
| σινεμπλόκ                   | sineblok                                                     | no   |
| βάση αμορτισέρ              | vasi-amortiser                                               | no   |
| ταμπούρο                    | tampoura                                                     | no   |
| σιαγόνες                    | siagones                                                     | no   |
| σερβόφρενο                  | servofreno                                                   | no   |
| βολάν                       | volan                                                        | no   |
| παρμπρίζ                    | parbriz                                                      | no   |
| φτερό                       | ftero                                                        | no   |
| μαρσπιέ                     | marspie                                                      | no   |
| καπό                        | kapo                                                         | no   |
| κόρνα                       | korna                                                        | no   |
| μάκτρο                      | maktra                                                       | no   |
| αισθητήρας στροφάλου        | aisthitiras-strofalou                                        | no   |
| μοτέρ καλοριφέρ             | moter-kalorifer                                              | no   |
| DPF                         | filtro-somatidion                                            | no   |
| φίλτρο σωματιδίων           | filtro-somatidion                                            | no   |
| αλυσίδα μηχανής             | moto-alysida                                                 | no   |
| γρανάζι μηχανής             | moto-granazia                                                | no   |
| ιμάντας σκούτερ             | scooter-imantas-cvt                                          | no   |
| βαριατόρ                    | scooter-variator                                             | no   |
| φυγοκεντρικός               | scooter-fygokentrikos                                        | no   |
| πιρούνι                     | moto-pirouni                                                 | no   |
| εξάτμιση μηχανής            | moto-exatmisi-teliko                                         | no   |
| μπαταρία μηχανής            | moto-mpataria                                                | no   |
| λάστιχο μηχανής             | moto-lastixo                                                 | no   |
| τακάκια μηχανής             | moto-takakia                                                 | no   |
| αμορτισέρ μηχανής           | moto-amortiser                                               | no   |
| καρμπυρατέρ μηχανής         | moto-karburater                                              | no   |
| σέλα                        | moto-sela                                                    | no   |
| μανέτες                     | moto-manetes                                                 | no   |
| ντίζα γκαζιού               | moto-ntiza-gkaziou                                           | no   |
| ντεπόζιτο μηχανής           | moto-ntepozito                                               | no   |
| ζελατίνα                    | moto-zelatina                                                | no   |
| καθρέπτης μηχανής           | moto-kathreftis                                              | no   |
| μπαγκαζιέρα                 | moto-bagaziera                                               | no   |
| σταντ                       | moto-stand                                                   | no   |
| ντίζα συμπλέκτη             | moto-ntiza-symplekti                                         | no   |
| γαλλικό                     | galliko-kleidi                                               | no   |
| καστάνια                    | karydakia-kastania                                           | no   |
| γερμανοπολύγωνο             | germanopolygono-kleidi                                       | no   |
| άλεν                        | kleidia-allen                                                | no   |
| σταυροκατσάβιδο             | katsavidi-stavros                                            | no   |
| ίσιο κατσαβίδι              | katsavidi-isio                                               | no   |
| τσιμπίδα                    | pensa                                                        | no   |
| κόφτης                      | plagiokoftis-koftis                                          | no   |
| ματσόλα                     | sfyri-matsola                                                | no   |
| φλεξ                        | goniakos-trochos                                             | no   |
| γρύλλος                     | grylos                                                       | no   |
| καβαλέτο                    | kavaleta-tripoda                                             | no   |
| ροπόκλειδο                  | dynamokleido                                                 | no   |
| πολύμετρο                   | polymetro                                                    | no   |
| αερόμετρο                   | manometro-elastikon                                          | no   |
| μπουλονόκλειδο              | mpoulonokleido-stavros                                       | no   |
| φορτιστής                   | fortistis-batarias                                           | no   |
| λάμπα συνεργείου            | fanos-synergeiou                                             | no   |
| μπετονιέρα οικοδομής        | betoniera                                                    | no   |
| σκαλωσιές                   | skalosia                                                     | no   |
| μπετό                       | beton                                                        | no   |
| τσιμέντα                    | tsimento                                                     | no   |
| σίδερο οικοδομής            | betonoverga                                                  | no   |
| πλέγμα μπετόν               | domiko-plegma                                                | no   |
| ξυλότυπος                   | kaloupi-xylotypos                                            | no   |
| τσιμεντότουβλο              | tsimentolithos                                               | no   |
| τουβλάκι                    | touvlo                                                       | no   |
| ασβέστη                     | asvestis                                                     | no   |
| σουβάς                      | sovas                                                        | no   |
| μυστριά                     | mystri                                                       | no   |
| σπάτουλες                   | spatoula                                                     | no   |
| αλφάδια                     | alfadi                                                       | no   |
| φτυάρι οικοδομής            | ftyari                                                       | no   |
| χειράμαξα                   | karotsi-oikodomis                                            | no   |
| βαριά                       | variopoula                                                   | no   |
| κεραμίδια                   | keramidi                                                     | no   |
| σκαπάνη                     | tsapa                                                        | no   |
| φτυάρι χωραφιού             | ftyari-chorafiou                                             | no   |
| γκασμάς                     | kasmas                                                       | no   |
| δρέπανος                    | drepani                                                      | no   |
| ψαλίδι κλαδέματος           | kladeftiri                                                   | no   |
| αλυσίδα αλυσοπρίονου        | alysopriono                                                  | no   |
| θαμνοκοπτικό                | chortokoptiko                                                | no   |
| νήμα χορτοκοπτικού          | mesineza                                                     | no   |
| ψεκαστικό                   | psekastiras                                                  | no   |
| λίπανση                     | lipasma                                                      | no   |
| φάρμακο φυτών               | fytofarmako                                                  | no   |
| αλέτρι                      | arotro                                                       | no   |
| σκαπτικό                    | freza                                                        | no   |
| γεωργικός ελκυστήρας        | trakter                                                      | no   |
| σωλήνας ποτίσματος          | lasticho-potismatos                                          | no   |
| μπεκ ποτίσματος             | stalaktis                                                    | no   |
| γκράνα                      | tsougrana                                                    | no   |
| πιρούνα                     | dikrani                                                      | no   |
| ελαιόδιχτα                  | elaiopana                                                    | no   |
| ραβδιστικό                  | elaioravdistiko                                              | no   |
| ρεζέρβα                     | rezerva                                                      | no   |
| φλοτέρ                      | floter                                                       | no   |
| παγούρι                     | pagouri                                                      | no   |
| πιτσιλίθρα                  | pitsilithra                                                  | no   |
| μπεκ νερού                  | pitsilithra                                                  | no   |
| καντράν                     | kantran                                                      | no   |
| κοντέρ                      | kantran                                                      | no   |
| φρέον                       | freon                                                        | no   | φρέον: scope decision — included as consumable/service entry, decoder-first |

_Slugs must match `seed/` (ASCII transliteration)._
