# Koncept att välja bland

Skisser som är ritade men inte byggda. Vi samlar flera och väljer sedan vad som ska in i spelet.

| Nr | Koncept | Läge | Kärnan | Bilder |
|---|---|---|---|---|
| 1 | Violetta linjen | Sparat som koncept, gillat | Dagsljus som flyttar sig under dygnet: strålning i ljuset, de bleka i skuggan. Ett nät i stället för en rak gång. | `utkast/violetta-linjen-*.png` |
| 2 | Huvudstaden, Monetny Dvor | Byggd, hela staden finns i spelet | Stor välbebodd station där varje yta är bebyggd sedan årtionden. En plats att återvända till. | `utkast/huvudstaden-c-*.png` (äldre: `-b-` och `-1` till `-4`) |

## Huvudstaden: vad som ska hålla länge utan nytt innehåll

- **Papper.** Tillfälligt pass, arbetspass, medborgare. Varje steg öppnar fler rum. Utan papper finns vägen via Undersidan.
- **Eget stånd eller egen vagn.** Hyr, inred och sälj sådant du odlat och byggt. Hyra varje vecka.
- **Priser som rör sig.** Tillgången styr vad saker kostar och hur många kapsyler en patron är värd.
- **Stadens behov.** Ström, vatten och mat går upp och ner. Brist släcker kvarter, höjer priser och ger arbete.
- **Kvällsliv.** Teater, bar och kackerlackslopp ger lugn, rykten och tillfälliga fördelar.

## Huvudstaden: byggregel från ledningen

Inga tomma salar med utspridda saker. Husen är hopbyggda i flera våningar utan mellanrum, av allt folk har hittat. Stationsväggen skymtar bara här och där. Det öppna är gångar och några få samlingsplatser. Det mesta är kuliss och behöver inte gå att gå in i. Ett fåtal ställen går att använda, och de ska synas på ljus och folk.

**Färgregel:** väggar och byggen har materialets egen färg: grått trä, naken plåt, rost, betong, tyg som smutsats ner. Det är spikat, svetsat eller bara ställt ihop av sådant som hittats på stationen eller burits ner från ytan. Stark färg sparas till ljus: lampor, eld, neon, scenen och de ställen man kan använda. Färg betyder alltså att något händer där.

**Tre delar som bryter av:**
- **Stora byggen:** pelartornet, vagnen på högkant och husbron över Stora trappan. De ska synas på håll och hjälpa spelaren att hitta.
- **Undersidan:** egen slinga längst ner. Låga, sneda hus, vatten på golvet, en gångväg av plank, läckande rör, svampodling och strålande tunnor.
- **Rådets kvarter:** stationens gamla sal, det enda som aldrig byggts över. Rakt, helt och upplyst, men slitet. Grind och vakter.

Skillnaden mellan rik och fattig syns på raka väggar, hela fönster och ljus, inte på starkare väggfärger.

## Byggregeln på fler platser, med början hemma

Ledningen vill ha Huvudstadens tänk (mer saker, mer variation, allt flyter ihop) på många av de andra områdena. Ordning: hemmet först, skiss innan bygge.

**Hemmet (godkänt och byggt, se `utkast/hemmet-4-byggt.png`; koden ligger i `src/cabins.js` och `src/maps8.js`):** `utkast/hemmet-1` till `-3` och `utkast/hemmet.js`.
- Tätheten växer med spelet: slitet och tomt vid start, fullt när tolv personer bor där.
- Varje person som flyttar in bygger en egen stuga som visar vem det är och vad personen gör. Två våningar längs norra spåret, två vid vaktposten.
- Pelarna blir möbler, tågvagnen får takodling och veranda, tunneln får vakttorn, jorden får plankkanter.
- Mitten av perrongen och all odlingsjord hålls fri åt spelaren.

**Marknaden (godkänd och byggd, se `utkast/marknaden-5-byggd.png`):** `utkast/marknaden-1` till `-4` och `utkast/marknaden.js`. En stad av varor: gränder mellan stånd, varugrop på gamla spåret, vapenpelare, kylrum, tehus, auktion och lastgård, med en bakgata så att man går runt i stället för rakt fram. Förslag på loopar: varugrop med nya fynd varje dag, kvällsauktion på oöppnade lådor, dagens bristvara.

**Rybachya (godkänd och byggd, se `utkast/rybachya-5-byggd.png`):** `utkast/rybachya-1` till `-4`, ritad av `utkast/rybachya.js`. En by på pålar runt en liten hamn, i två våningar, med gamla båtar som tak, flytande hus, hus på väggen och sovplatser i tunnor och skrov. Delar: nätlofterna i väster, rökeriet och rensborden i söder, båtvarvet i öster, vågen på en flotte i mitten, repens rum i berget. Lavr, Nonna, Glasha, Vadim, klockan, fiskeplatserna och bakvägen från slussen ska vara kvar.
- **Egna burar:** du sätter ut burar med bete från din odling. Plats, bete och vattenstånd avgör vad som sitter i när du kommer tillbaka.
- **Nattbåten:** du ror ut från ljuset. Ju längre ut, desto bättre fångst, men lampoljan tar slut och något följer efter.
- **Vågen:** varje kväll vägs dagens största fisk. Störst tar potten, och rekordet står på tavlan.

**Ytan (godkänd och byggd, se `utkast/ytan-5-byggd.png`):** `utkast/ytan-1` till `-4`, ritad av `utkast/ytan.js`. Rutnätet av breda gator ersätts av ett tätt stadskvarter där ras, spärrar och gårdar styr vägen. Husen har avskurna rum, spikade fönster och lampor hos någon som bor kvar. Platser: metron, torget med de lämnade resväskorna, sista spärren, höghuset som ligger ner, passagen, gårdarna, parken med pariserhjulet, kyrkan, den brutna bron.
- **Gömslen:** man tar över ett rum, spikar igen, eldar, lagrar och sover där. Därifrån når man längre och kan vänta ut svarta vinden. Det slits och behöver ses till.
- **Takvägen:** egna plankor och repbroar mellan taken. Förbi hundar och dimma, men synlig för fågeln. Svarta vinden kan ta en bro.
- **Reviren:** varje kvarter har någon som äger det, och det flyttar sig. Man läser spår (rivna träd, ben, tystnad) och flyttar djuren med bete, eld eller varandra.
- Ska vara kvar: vägen upp hemifrån, de öppna husen med fynd, vädret, svarta vinden, dagens ledtrådar, brunnslocken och väskan man tappar. Djuren lär sig inte av spelaren.

**Gröna linjens tunnlar (skiss, väntar på svar):** `utkast/grona-linjen-1` till `-3`, ritade av `utkast/grona-linjen.js`. Samma tio platser, samma saker att laga och samma läger som i dag, men formen är ny: smala, böjda rör i slingor i stället för en rak gång med fyrkantiga rum. Tre förslag: **De bleka** (folk utan lampor, som bara öppnar och handlar när din lampa är släckt), **rötterna** (spärrar en gång och öppnar en annan var tredje dag, kan huggas upp men det väcker det som sover) och **egna svamphyllor** (sätt upp hyllor på fuktiga ställen längs linjen, de växer i mörker och skördas när man går förbi; De bleka vaktar dem om de tycker om dig).

**Service-tunnlar (önskemål från användaren, skiss `utkast/grona-linjen-4` och `-5`, väntar på svar):** 13 små rum och 17 smala gångar i tegel bakom metrotunnlarna, de flesta genvägar mellan två tunnlar. Fyra sorters ingångar: öppen lucka, ståldörr som låses upp från andra sidan och sedan är öppen för gott, igenvuxen av rötter, och lös plåt som man märker på draget. Rummen ska ha olika nytta (delar, sovplats, arbetsbänk, fynd) och en del är bara stämning.

**Kuznechnaya (tredje skissen, godkänd och byggd):** `utkast/kuznechnaya-c-1` och `-c-2`, ritade av `utkast/kuznechnaya3.js`. Två försök är förkastade: det första (`kuznechnaya-1` till `-4`) var ett järnverk, det andra (`-b-1`, `-b-2`) hade för öppna hallar och för stora maskiner. Regeln för stationen, och för alla metromiljöer: smala, böjda rör med gjutna ringar och räls, korta gångar emellan, inga hallar och inga stora maskiner. Folk bor längs väggarna, i nischer och i vagnar som blivit stående. Två spår och en smal perrong, ett sidospår (Desertörerna), kurvan där tåget vänder (Kolonnen), en dräneringsgång (Upphittarna), en rasad rulltrappa (högen att gräva i). Smedjan är ett badkar i en nisch. Matushka är en bit räls i en kedja som en gubbe slår på, så att alla håller takten.
- **Egen eld:** man hyr en härd och smider av eget skrot, i takt med hammaren. Metallen och takten avgör hur bra det blir.
- **Vem får vapnen:** de tre grupperna lägger beställningar. Den man levererar till blir starkare och flyttar fronten i tunneln.
- **Slaggen:** varje dag tippas ny slagg. Man gräver så länge man vågar innan den bränner eller något oexploderat rör sig.
