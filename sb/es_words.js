/* ============================================================
   SPANISH: the words from 430 to 1,000
   Twenty more sets, merged into ES_VOCAB. One word a line:
   word | meaning | part of speech | forms or notes | example | example in English
   A word's place in its set is its id on the schedule, so add new
   words at the end of a set and never reorder one.
   ============================================================ */

/* the lines of a set as rows: every field trimmed, in the order they are written */
function lgRows(text) { return text.trim().split("\n").map(function (l) { return l.split("|").map(function (x) { return x.trim(); }); }); }

var ES_WORDS = [
{ id: "es_v15", title: "Little words: where and which way", sub: "A, en, con, sin, desde, hasta", gist: "The prepositions are in nearly every sentence. You have been reading them in the examples; now they go on the schedule.",
  intro: "Two joins to learn at once: a + el = al, and de + el = del. Many place words are built with de: cerca de, detrás de, encima de.", rows: lgRows(`
a | to / at | prep | al = a + el; also before a person: veo a Ana | Vamos a la playa. | We're going to the beach.
en | in / on / at | prep |  | Estoy en casa. | I'm at home.
con | with | prep | conmigo = with me, contigo = with you | Café con leche, por favor. | Coffee with milk, please.
sin | without | prep |  | Un té sin azúcar. | A tea without sugar.
para | for / in order to | prep | purpose, person, deadline | Este regalo es para ti. | This present is for you.
por | because of / through / per | prep | cause, route, exchange | Paseamos por el parque. | We walk through the park.
desde | from / since | prep | desde hace = for (a length of time) | Vivo aquí desde enero. | I have lived here since January.
hasta | until / as far as | prep |  | Trabajo hasta las cinco. | I work until five.
entre | between / among | prep |  | El banco está entre el hotel y la plaza. | The bank is between the hotel and the square.
sobre | about / on top of | prep |  | Es un libro sobre la guerra. | It's a book about the war.
a través de | through / across | prep |  | Miro a través de la ventana. | I look through the window.
contra | against | prep |  | Jugamos contra un equipo fuerte. | We play against a strong team.
según | according to | prep |  | Según Ana, hoy no hay clase. | According to Ana, there's no class today.
durante | during | prep |  | No hablo durante la película. | I don't talk during the film.
hacia | towards | prep |  | Camina hacia la estación. | He walks towards the station.
detrás de | behind | prep |  | El perro está detrás de la puerta. | The dog is behind the door.
delante de | in front of | prep |  | Te espero delante del cine. | I'll wait for you in front of the cinema.
al lado de | next to | prep |  | Vivo al lado de la escuela. | I live next to the school.
encima de | on top of (an object) | prep |  | Las llaves están encima de la mesa. | The keys are on top of the table.
debajo de | underneath | prep |  | El gato duerme debajo de la cama. | The cat sleeps under the bed.
dentro de | inside / within (time) | prep |  | Salimos dentro de una hora. | We leave in an hour.
fuera de | outside of | prep |  | Vive fuera de la ciudad. | She lives outside the city.
alrededor de | around | prep |  | Hay árboles alrededor de la casa. | There are trees around the house.
enfrente de | opposite / facing | prep |  | La farmacia está enfrente de la plaza. | The pharmacy is opposite the square.
pero | but | conj |  | Quiero ir, pero no puedo. | I want to go, but I can't.
o | or | conj | u before o-/ho- | ¿Té o café? | Tea or coffee?
ni | nor / not even | conj | ni … ni = neither … nor | No como carne ni pescado. | I don't eat meat or fish.
que | that / which / who | conj | no accent when it joins | Creo que sí. | I think so.
como | like / as | conj | no accent when it is not a question | Habla como su padre. | He talks like his father.
`) },
{ id: "es_v16", title: "Little words: who, which, how many", sub: "Este, algo, nadie, todo, otro", gist: "The words that point and count. Most are among the two hundred commonest in the language.",
  intro: "Negative words after the verb need no in front: no veo a nadie. Alguno and ninguno lose the -o before a masculine noun: algún día, ningún problema.", rows: lgRows(`
este | this (next to me) | pron | esta, estos, estas | Este libro es mío. | This book is mine.
ese | that (near you) | pron | esa, esos, esas | ¿Quién es ese chico? | Who is that boy?
aquel | that (over there) | pron | aquella, aquellos, aquellas | Aquel día llovió mucho. | That day it rained a lot.
algo | something | pron |  | ¿Quieres algo de beber? | Do you want something to drink?
nada | nothing | pron | no … nada | No tengo nada. | I have nothing.
alguien | someone | pron |  | Alguien llama a la puerta. | Someone is knocking at the door.
nadie | nobody | pron | no … nadie | Nadie lo sabe. | Nobody knows.
alguno | some / any | pron | algún before a m. noun; alguna, algunos, algunas | ¿Tienes alguna pregunta? | Do you have any questions?
ninguno | none / not any | pron | ningún before a m. noun; ninguna | Ninguno de ellos vino. | None of them came.
todo | all / everything | pron | toda, todos, todas | Todo está bien. | Everything is fine.
otro | another / other | adj | otra, otros, otras; never un otro | Otro café, por favor. | Another coffee, please.
mismo | same | adj | misma, mismos, mismas | Vivimos en la misma calle. | We live on the same street.
propio | own | adj | propia, propios, propias | Tiene su propio negocio. | He has his own business.
poco | little / few | adj | poca, pocos, pocas | Tengo poco tiempo. | I have little time.
más | more | adv |  | Necesito más agua. | I need more water.
menos | less / minus | adv | a menos que = unless | Hoy hace menos frío. | It's less cold today.
muy | very | adv | before adjectives and adverbs | Es muy tarde. | It's very late.
tan | so / as (with an adjective) | adv | tan … como = as … as | No es tan difícil. | It's not so difficult.
tanto | so much / as much | adj | tanta, tantos, tantas | No comas tanto. | Don't eat so much.
cuál | which one | pron | cuáles (pl.) | ¿Cuál prefieres? | Which one do you prefer?
cuánto | how much / how many | pron | cuánta, cuántos, cuántas | ¿Cuánto cuesta? | How much does it cost?
cualquiera | any (at all) | pron | cualquier before a noun | Puedes venir cualquier día. | You can come any day.
ambos | both | adj | ambas; los dos in speech | Ambos equipos jugaron bien. | Both teams played well.
varios | several | adj | varias | Tengo varios amigos en Chile. | I have several friends in Chile.
ahí | there (near you) | adv | allí = over there | Tus llaves están ahí. | Your keys are there.
así | like this / so | adv |  | Se hace así. | You do it like this.
mejor | better / best | adj | mejores | Este vino es mejor. | This wine is better.
peor | worse / worst | adj | peores | El tiempo es peor hoy. | The weather is worse today.
incluso | even | adv |  | Incluso mi abuela juega. | Even my grandmother plays.
`) },
{ id: "es_v17", title: "Thirty more everyday verbs", sub: "Poner, salir, llegar, volver, dejar", gist: "After the first thirty verbs, these do most of the work in ordinary talk.",
  intro: "Poner, salir, traer and caer add a g in the yo form: pongo, salgo, traigo, caigo. Quedar means to be left, to arrange to meet, and to suit; quedarse means to stay.", rows: lgRows(`
poner | to put | verb | pongo, pones, pone | ¿Dónde pongo las llaves? | Where do I put the keys?
salir | to go out / leave | verb | salgo, sales, sale | Salimos a las ocho. | We leave at eight.
llegar | to arrive | verb | regular -ar; llegué | El tren llega tarde. | The train arrives late.
volver | to return / come back | verb | vuelvo, vuelves, vuelve; volver a + inf = again | Vuelvo mañana. | I'm coming back tomorrow.
seguir | to follow / continue | verb | sigo, sigues, sigue; + gerund = still | Sigo aquí. | I'm still here.
llamar | to call | verb | regular -ar | Te llamo luego. | I'll call you later.
dejar | to leave (something) / let | verb | dejar de + inf = to stop | Déjame ver. | Let me see.
buscar | to look for | verb | busqué; no preposition | Busco mis llaves. | I'm looking for my keys.
traer | to bring | verb | traigo, traes, trae | ¿Me traes un vaso? | Will you bring me a glass?
mirar | to look at / watch | verb | regular -ar | Mira esta foto. | Look at this photo.
entrar | to enter | verb | entrar en or a | Entra, por favor. | Come in, please.
usar | to use | verb | regular -ar | ¿Puedo usar tu teléfono? | Can I use your phone?
pagar | to pay | verb | pagué | Pago yo. | I'll pay.
vender | to sell | verb | regular -er | Quiero vender mi coche. | I want to sell my car.
enviar | to send | verb | envío, envías, envía | Te envío un mensaje. | I'm sending you a message.
recibir | to receive | verb | regular -ir | Recibí tu carta. | I got your letter.
quedarse | to stay | verb | me quedo, te quedas, se queda | Me quedo en casa. | I'm staying at home.
caer | to fall | verb | caigo, caes, cae | La nieve cae despacio. | The snow falls slowly.
correr | to run | verb | regular -er | Corro cada mañana. | I run every morning.
andar | to walk / go about | verb | preterite anduve | Me gusta andar por la ciudad. | I like walking around the city.
subir | to go up / get on | verb | regular -ir | Subimos al autobús. | We get on the bus.
bajar | to go down / get off | verb | regular -ar | Bajo en la próxima parada. | I'm getting off at the next stop.
cambiar | to change | verb | regular -ar | Quiero cambiar la fecha. | I want to change the date.
olvidar | to forget | verb | also olvidarse de | No olvides el pasaporte. | Don't forget your passport.
recordar | to remember / remind | verb | recuerdo, recuerdas; also acordarse de | No recuerdo su nombre. | I don't remember his name.
mostrar | to show | verb | muestro, muestras; also enseñar | Te voy a mostrar la casa. | I'm going to show you the house.
intentar | to try (to do) | verb | regular -ar | Voy a intentar dormir. | I'm going to try to sleep.
elegir | to choose | verb | elijo, eliges, elige | Tienes que elegir uno. | You have to choose one.
coger | to grab / catch | verb | cojo; vulgar in much of Latin America, use tomar | Coge el paraguas. | Grab the umbrella.
faltar | to be missing / lacking | verb | works like gustar | Falta un jugador. | One player is missing.
`) },
{ id: "es_v18", title: "Describing things", sub: "Big, new, cheap, clean, slow", gist: "Adjectives in pairs of opposites, which is the quickest way to keep them.",
  intro: "Most adjectives follow the noun. Bueno, malo and grande shorten in front of one: un buen día, un mal momento, una gran idea.", rows: lgRows(`
grande | big | adj | gran before a noun | Es una casa grande. | It's a big house.
pequeño | small | adj | pequeña | Mi piso es pequeño. | My flat is small.
nuevo | new | adj | nueva | Tengo un trabajo nuevo. | I have a new job.
bueno | good | adj | buena; buen before a m. noun | El pan es muy bueno. | The bread is very good.
malo | bad | adj | mala; mal before a m. noun | No es una mala idea. | It's not a bad idea.
largo | long | adj | larga | El viaje es largo. | The trip is long.
corto | short (length) | adj | corta; bajo for people | La película es corta. | The film is short.
ancho | wide | adj | ancha | El río es muy ancho. | The river is very wide.
estrecho | narrow | adj | estrecha | Es una calle estrecha. | It's a narrow street.
gordo | fat | adj | gorda | El gato está gordo. | The cat is fat.
delgado | thin / slim | adj | delgada | Mi hermano es alto y delgado. | My brother is tall and slim.
limpio | clean | adj | limpia | La cocina está limpia. | The kitchen is clean.
sucio | dirty | adj | sucia | Mis zapatos están sucios. | My shoes are dirty.
barato | cheap | adj | barata | El vino aquí es barato. | Wine is cheap here.
caro | expensive | adj | cara | Es demasiado caro. | It's too expensive.
pobre | poor | adj | same for both genders | Es un país pobre. | It's a poor country.
lleno | full | adj | llena | El autobús está lleno. | The bus is full.
vacío | empty | adj | vacía | La nevera está vacía. | The fridge is empty.
abierto | open | adj | abierta | El museo está abierto. | The museum is open.
cerrado | closed | adj | cerrada | La tienda está cerrada. | The shop is closed.
libre | free / available | adj | gratis = free of charge | ¿Está libre esta silla? | Is this chair free?
ocupado | busy / taken | adj | ocupada | Hoy estoy ocupado. | I'm busy today.
rápido | fast | adj | rápida; also an adverb | Es un jugador rápido. | He's a fast player.
lento | slow | adj | lenta; despacio = slowly | El internet es lento. | The internet is slow.
duro | hard (to the touch) / tough | adj | dura | El pan está duro. | The bread is hard.
blando | soft | adj | blanda; suave = smooth, gentle | La cama es muy blanda. | The bed is very soft.
pesado | heavy | adj | pesada; also annoying | La maleta es pesada. | The suitcase is heavy.
ligero | light (weight) | adj | ligera | Prefiero una comida ligera. | I prefer a light meal.
guapo | good-looking | adj | guapa | Tu hermano es muy guapo. | Your brother is very good-looking.
feo | ugly | adj | fea | Es un edificio feo. | It's an ugly building.
`) },
{ id: "es_v19", title: "The core abstract nouns", sub: "Life, part, way, truth, reason", gist: "Nouns with no picture, which is why they need the schedule more than table and chair do.",
  intro: "Nouns in -ción, -sión, -dad and -tad are feminine: la opción, la edad, la amistad. La gente is singular in Spanish: la gente es amable.", rows: lgRows(`
vida | life | n | la | La vida es corta. | Life is short.
muerte | death | n | la | La muerte del rey fue noticia. | The king's death was news.
gente | people (in general) | n | la, singular | Hay mucha gente aquí. | There are a lot of people here.
persona | person | n | la, for men too | Es una buena persona. | He's a good person.
parte | part | n | la | Es la mejor parte. | It's the best part.
lugar | place | n | el; also sitio | Es un lugar tranquilo. | It's a quiet place.
lado | side | n | el | Está al otro lado. | It's on the other side.
manera | way / manner | n | la; de esta manera | No hay otra manera. | There's no other way.
forma | shape / form | n | la; estar en forma = be fit | Tiene forma de estrella. | It has the shape of a star.
ejemplo | example | n | el; por ejemplo = for example | Dame un ejemplo. | Give me an example.
idea | idea | n | la | ¡Qué buena idea! | What a good idea!
verdad | truth | n | la; ¿verdad? = right? | Dime la verdad. | Tell me the truth.
mentira | lie | n | la | Eso es mentira. | That's a lie.
razón | reason | n | la; tener razón = be right | No sé la razón. | I don't know the reason.
grupo | group | n | el; also a band | Somos un grupo pequeño. | We are a small group.
número | number | n | el | ¿Cuál es tu número? | What's your number?
punto | point / full stop | n | el | Es un punto importante. | It's an important point.
vez | time (occasion) | n | la, pl. veces | Es la primera vez. | It's the first time.
caso | case | n | el; en ese caso | En ese caso, me quedo. | In that case, I'll stay.
hecho | fact | n | el; de hecho = in fact | Es un hecho. | It's a fact.
final | end | n | el; al final = in the end | El final es triste. | The ending is sad.
principio | beginning | n | el; al principio = at first | Al principio no entendía nada. | At first I understood nothing.
amor | love | n | el | Es una historia de amor. | It's a love story.
edad | age | n | la | Tenemos la misma edad. | We are the same age.
diferencia | difference | n | la | No veo la diferencia. | I don't see the difference.
experiencia | experience | n | la | Tiene mucha experiencia. | She has a lot of experience.
regla | rule / ruler | n | la | Es una regla fácil. | It's an easy rule.
tema | topic | n | el, despite the -a | Cambiemos de tema. | Let's change the subject.
tipo | type / kind | n | el; in Spain also a guy | ¿Qué tipo de música te gusta? | What kind of music do you like?
`) },
{ id: "es_v20", title: "Family and people", sub: "Grandparents, couples, neighbours", gist: "The rest of the family and the people around it, with the verbs of a life.",
  intro: "The masculine plural covers a mixed group: los hijos are sons and daughters, los padres are parents, los abuelos are grandparents.", rows: lgRows(`
hijo | son | n | el; hijos = children (of someone) | Su hijo tiene dos años. | Their son is two.
hija | daughter | n | la | Mi hija estudia medicina. | My daughter studies medicine.
abuelo | grandfather | n | el | Mi abuelo vive con nosotros. | My grandfather lives with us.
abuela | grandmother | n | la | La sopa de mi abuela es la mejor. | My grandmother's soup is the best.
tío | uncle | n | el; tía = aunt; in Spain also mate | Mi tío es médico. | My uncle is a doctor.
primo | cousin | n | el; prima (f.) | Tengo cinco primos. | I have five cousins.
sobrino | nephew | n | el; sobrina = niece | Mi sobrino juega al fútbol. | My nephew plays football.
nieto | grandson | n | el; nieta = granddaughter | Tiene un nieto en Chile. | She has a grandson in Chile.
marido | husband | n | el; esposo is more formal | Su marido cocina bien. | Her husband cooks well.
esposa | wife | n | la; mujer in Spain | Vino con su esposa. | He came with his wife.
novio | boyfriend | n | el; also groom | Mi novio es sueco. | My boyfriend is Swedish.
novia | girlfriend | n | la; also bride | Tiene novia. | He has a girlfriend.
padres | parents | n | los | Mis padres viven en Toronto. | My parents live in Toronto.
bebé | baby | n | el / la | El bebé duerme. | The baby is sleeping.
adulto | adult | n | el; adulta (f.) | Dos adultos y un niño. | Two adults and a child.
vecino | neighbour | n | el; vecina (f.) | Mi vecino toca la guitarra. | My neighbour plays the guitar.
invitado | guest | n | el; invitada (f.) | Los invitados llegan a las siete. | The guests arrive at seven.
señor | Mr / gentleman | n | el; Sr. | Buenos días, señor López. | Good morning, Mr López.
señora | Mrs / lady | n | la; Sra. | La señora busca un taxi. | The lady is looking for a taxi.
desconocido | stranger | n | el; desconocida (f.) | No hables con desconocidos. | Don't talk to strangers.
pareja | couple / partner | n | la, for both | Hacen buena pareja. | They make a good couple.
soltero | single (not married) | adj | soltera | ¿Estás soltero? | Are you single?
casado | married | adj | casada | Están casados desde hace diez años. | They have been married for ten years.
boda | wedding | n | la | La boda es en junio. | The wedding is in June.
cumpleaños | birthday | n | el, same in the plural | ¡Feliz cumpleaños! | Happy birthday!
nacer | to be born | verb | nací, naciste, nació | Nací en Canadá. | I was born in Canada.
casarse | to get married | verb | me caso, te casas; casarse con | Se casan en mayo. | They're getting married in May.
morir | to die | verb | muero, mueres; murió | Su perro va a morir pronto. | His dog is going to die soon.
`) },
{ id: "es_v21", title: "Colours, order and bigger numbers", sub: "Rojo, primero, treinta, un millón", gist: "Colours, first to last, and the tens you have been building by rule.",
  intro: "Colours are adjectives and agree: una casa blanca, ojos azules. Primero and tercero lose the -o before a masculine noun: el primer día, el tercer piso.", rows: lgRows(`
rojo | red | adj | roja; red wine is vino tinto | Tengo un coche rojo. | I have a red car.
azul | blue | adj | azules | El cielo está azul. | The sky is blue.
verde | green | adj | verdes | Quiero una manzana verde. | I want a green apple.
amarillo | yellow | adj | amarilla | El taxi es amarillo. | The taxi is yellow.
negro | black | adj | negra | Llevo zapatos negros. | I'm wearing black shoes.
blanco | white | adj | blanca | La nieve es blanca. | Snow is white.
gris | grey | adj | grises | Hoy el cielo está gris. | The sky is grey today.
marrón | brown | adj | marrones; café in much of Latin America | Tiene los ojos marrones. | She has brown eyes.
naranja | orange | adj | also the fruit, la naranja | Mi bicicleta es naranja. | My bicycle is orange.
rosa | pink | adj | also rose, la rosa; rosado in Latin America | Lleva una camiseta rosa. | She's wearing a pink T-shirt.
morado | purple | adj | morada | Me gusta el color morado. | I like the colour purple.
primero | first | adj | primer before a m. noun; primera | Primero, comemos. | First, we eat.
segundo | second | adj | segunda; also a second of time | Vivo en el segundo piso. | I live on the second floor.
tercero | third | adj | tercer before a m. noun; tercera | Es la tercera calle a la derecha. | It's the third street on the right.
cuarto | fourth | adj | cuarta; also a quarter, a room | Terminamos en cuarto lugar. | We finished in fourth place.
quinto | fifth | adj | quinta | Es mi quinto café. | It's my fifth coffee.
último | last (in a series) | adj | última | Es el último tren. | It's the last train.
próximo | next (coming) | adj | próxima | Nos vemos la próxima semana. | See you next week.
pasado | last (most recent) / past | adj | pasada; el pasado = the past | El mes pasado fui a Madrid. | Last month I went to Madrid.
siguiente | following | adj | siguientes | Al día siguiente nevó. | The next day it snowed.
mitad | half | n | la; medio = half (adj.) | Quiero la mitad. | I want half.
treinta | thirty | num | treinta y uno | Tengo treinta minutos. | I have thirty minutes.
cuarenta | forty | num |  | Son cuarenta euros. | That's forty euros.
cincuenta | fifty | num |  | Hay cincuenta alumnos. | There are fifty pupils.
sesenta | sixty | num |  | Una hora tiene sesenta minutos. | An hour has sixty minutes.
setenta | seventy | num |  | Mi abuelo tiene setenta años. | My grandfather is seventy.
ochenta | eighty | num |  | Cuesta ochenta dólares. | It costs eighty dollars.
noventa | ninety | num |  | Llegamos en noventa minutos. | We arrive in ninety minutes.
quinientos | five hundred | num | quinientas | Pagué quinientos pesos. | I paid five hundred pesos.
millón | million | num | un millón de, pl. millones | Cuesta un millón de euros. | It costs a million euros.
`) },
{ id: "es_v22", title: "Around the house", sub: "Rooms, furniture, the table", gist: "What you touch every day. Put a word on each thing for a week.",
  intro: "The bathroom is el baño everywhere. A fridge is la nevera in Spain, el refrigerador in Mexico and la heladera in Argentina.", rows: lgRows(`
sala | living room | n | la; salón in Spain | La tele está en la sala. | The TV is in the living room.
baño | bathroom | n | el | ¿Dónde está el baño? | Where is the bathroom?
dormitorio | bedroom | n | el | El dormitorio es pequeño. | The bedroom is small.
comedor | dining room | n | el | Cenamos en el comedor. | We have dinner in the dining room.
jardín | garden | n | el, pl. jardines | Los niños juegan en el jardín. | The children play in the garden.
escalera | stairs / ladder | n | la | Sube por la escalera. | Go up the stairs.
ascensor | lift / elevator | n | el; elevador in Mexico | El ascensor no funciona. | The lift isn't working.
pared | wall (inside) | n | la | Hay una foto en la pared. | There's a photo on the wall.
suelo | floor / ground | n | el; piso in Latin America | El perro duerme en el suelo. | The dog sleeps on the floor.
techo | ceiling / roof | n | el | El techo es muy alto. | The ceiling is very high.
lámpara | lamp | n | la | Apaga la lámpara. | Turn off the lamp.
sofá | sofa | n | el | Me siento en el sofá. | I sit down on the sofa.
armario | wardrobe / cupboard | n | el; clóset in Mexico | La ropa está en el armario. | The clothes are in the wardrobe.
nevera | fridge | n | la | Hay leche en la nevera. | There's milk in the fridge.
horno | oven | n | el | El pollo está en el horno. | The chicken is in the oven.
plato | plate / dish | n | el | Lava los platos, por favor. | Wash the dishes, please.
vaso | glass (for drinking) | n | el; copa = wine glass | Un vaso de agua, por favor. | A glass of water, please.
taza | cup | n | la | Quiero una taza de té. | I want a cup of tea.
cuchillo | knife | n | el | El cuchillo no corta. | The knife doesn't cut.
tenedor | fork | n | el | Me falta un tenedor. | I'm missing a fork.
cuchara | spoon | n | la | La sopa se come con cuchara. | You eat soup with a spoon.
botella | bottle | n | la | Compra una botella de vino. | Buy a bottle of wine.
toalla | towel | n | la | La toalla está mojada. | The towel is wet.
jabón | soap | n | el | No hay jabón en el baño. | There's no soap in the bathroom.
espejo | mirror | n | el | Se mira en el espejo. | She looks at herself in the mirror.
basura | rubbish / trash | n | la | Saca la basura. | Take out the rubbish.
manta | blanket | n | la; cobija in Mexico | Tengo frío, dame una manta. | I'm cold, give me a blanket.
almohada | pillow | n | la | La almohada es muy blanda. | The pillow is very soft.
alquiler | rent | n | el | El alquiler es muy caro. | The rent is very expensive.
mueble | piece of furniture | n | el; los muebles = furniture | Compramos muebles nuevos. | We're buying new furniture.
`) },
{ id: "es_v23", title: "More food and drink", sub: "The market, the bar, the kitchen", gist: "Enough for a whole menu, and for the waiter.",
  intro: "Regional pairs: zumo and jugo (juice), gamba and camarón (prawn), frijoles, judías and porotos (beans). A waiter is camarero in Spain and mesero in Mexico.", rows: lgRows(`
cerdo | pork / pig | n | el | No como cerdo. | I don't eat pork.
jamón | ham | n | el | Un bocadillo de jamón, por favor. | A ham sandwich, please.
mariscos | seafood | n | los | Los mariscos son frescos. | The seafood is fresh.
tomate | tomato | n | el; jitomate in Mexico | Una ensalada de tomate. | A tomato salad.
cebolla | onion | n | la | La cebolla me hace llorar. | Onion makes me cry.
ajo | garlic | n | el | La salsa lleva ajo. | The sauce has garlic in it.
zanahoria | carrot | n | la | El caballo come una zanahoria. | The horse is eating a carrot.
ensalada | salad | n | la | De primero, una ensalada. | A salad to start.
frijoles | beans | n | los; judías in Spain | Arroz con frijoles. | Rice with beans.
maíz | corn | n | el | Las tortillas son de maíz. | The tortillas are made of corn.
limón | lemon | n | el; lime in Mexico | Té con limón. | Tea with lemon.
plátano | banana | n | el; banana in Argentina | Como un plátano antes de entrenar. | I eat a banana before training.
fresa | strawberry | n | la; frutilla in Argentina | Quiero un helado de fresa. | I want a strawberry ice cream.
uva | grape | n | la | Comemos doce uvas en Nochevieja. | We eat twelve grapes on New Year's Eve.
aceite | oil | n | el | El aceite de oliva es español. | The olive oil is Spanish.
pimienta | pepper (spice) | n | la; pimiento = the vegetable | Sal y pimienta. | Salt and pepper.
salsa | sauce | n | la | La salsa pica mucho. | The sauce is very hot.
helado | ice cream | n | el | ¿Quieres un helado? | Do you want an ice cream?
pastel | cake | n | el; tarta in Spain | Hay pastel de chocolate. | There's chocolate cake.
galleta | biscuit / cookie | n | la | Come una galleta. | Have a biscuit.
zumo | juice | n | el; jugo in Latin America | Un zumo de naranja. | An orange juice.
vino | wine | n | el; tinto = red | El vino tinto es de Rioja. | The red wine is from Rioja.
cerveza | beer | n | la; caña = a small draught beer | Dos cervezas, por favor. | Two beers, please.
camarero | waiter | n | el; camarera (f.); mesero in Mexico | El camarero trae la cuenta. | The waiter brings the bill.
propina | tip | n | la | Dejamos una propina. | We leave a tip.
probar | to try / taste | verb | pruebo, pruebas, prueba | Tienes que probar la paella. | You have to try the paella.
picante | spicy | adj | picantes | No me gusta la comida picante. | I don't like spicy food.
dulce | sweet | adj | dulces | El té está muy dulce. | The tea is very sweet.
salado | salty / savoury | adj | salada | La sopa está salada. | The soup is salty.
fresco | fresh / cool | adj | fresca | El pescado es fresco. | The fish is fresh.
`) },
{ id: "es_v24", title: "The calendar", sub: "Months, holidays, before and after", gist: "The twelve months, and the words that put events in order.",
  intro: "Months take no capital and no article: en enero. Dates use cardinal numbers with el: el tres de mayo. Only the first can be el primero.", rows: lgRows(`
enero | January | n | el uno de enero | En enero hace mucho frío. | It's very cold in January.
febrero | February | n |  | Febrero es corto. | February is short.
marzo | March | n |  | La liga termina en marzo. | The league ends in March.
abril | April | n |  | En abril llueve. | It rains in April.
mayo | May | n |  | Nos casamos en mayo. | We're getting married in May.
junio | June | n |  | El curso acaba en junio. | The course ends in June.
julio | July | n |  | Julio es muy caluroso. | July is very hot.
agosto | August | n |  | En agosto cierra todo. | Everything closes in August.
septiembre | September | n |  | Las clases empiezan en septiembre. | Classes start in September.
octubre | October | n |  | La temporada empieza en octubre. | The season starts in October.
noviembre | November | n |  | Vino en noviembre. | She came in November.
diciembre | December | n |  | En diciembre voy a casa. | I go home in December.
fin de semana | weekend | n | el | ¿Qué haces este fin de semana? | What are you doing this weekend?
fecha | date (calendar) | n | la | ¿Qué fecha es hoy? | What's the date today?
siglo | century | n | el | Vivimos en el siglo XXI. | We live in the 21st century.
momento | moment | n | el | Un momento, por favor. | One moment, please.
rato | a while | n | el; hace un rato = a while ago | Nos vemos en un rato. | See you in a while.
mediodía | noon | n | el | Comemos al mediodía. | We eat at noon.
medianoche | midnight | n | la | El bar cierra a medianoche. | The bar closes at midnight.
madrugada | the early hours | n | la | Llegó a las tres de la madrugada. | He arrived at three in the morning.
anoche | last night | adv |  | Anoche dormí mal. | I slept badly last night.
anteayer | the day before yesterday | adv |  | Llegó anteayer. | He arrived the day before yesterday.
pasado mañana | the day after tomorrow | adv |  | El examen es pasado mañana. | The exam is the day after tomorrow.
antes | before / earlier | adv | antes de + noun | Antes vivía en Lima. | I used to live in Lima.
después | afterwards | adv | después de + noun | Después vamos al cine. | Afterwards we're going to the cinema.
luego | then / later | adv | hasta luego = see you later | Luego te cuento. | I'll tell you later.
vacaciones | holidays / vacation | n | las | Estamos de vacaciones. | We're on holiday.
fiesta | party / public holiday | n | la | Hay una fiesta el sábado. | There's a party on Saturday.
Navidad | Christmas | n | la | ¡Feliz Navidad! | Merry Christmas!
regalo | present / gift | n | el | Tengo un regalo para ti. | I have a present for you.
`) },
{ id: "es_v25", title: "The city and the trip", sub: "Airport, metro, suitcase, delay", gist: "Everything between the front door and the hotel desk.",
  intro: "To drive is conducir in Spain and manejar in Latin America; a car is coche in Spain, carro in Mexico and auto in Argentina.", rows: lgRows(`
iglesia | church | n | la | La iglesia es del siglo XII. | The church is from the 12th century.
museo | museum | n | el | El museo cierra los lunes. | The museum closes on Mondays.
biblioteca | library | n | la; librería = bookshop | Estudio en la biblioteca. | I study in the library.
parque | park | n | el | Corremos en el parque. | We run in the park.
puente | bridge | n | el; also a long weekend | El puente cruza el río. | The bridge crosses the river.
puerto | port / harbour | n | el | Los barcos están en el puerto. | The boats are in the harbour.
aeropuerto | airport | n | el | ¿Cómo llego al aeropuerto? | How do I get to the airport?
centro | centre / downtown | n | el | El hotel está en el centro. | The hotel is in the centre.
barrio | neighbourhood | n | el | Es un barrio tranquilo. | It's a quiet neighbourhood.
mercado | market | n | el | Compro fruta en el mercado. | I buy fruit at the market.
supermercado | supermarket | n | el | El supermercado abre a las nueve. | The supermarket opens at nine.
esquina | corner (of a street) | n | la; rincón = corner of a room | Está en la esquina. | It's on the corner.
semáforo | traffic light | n | el | Gira en el semáforo. | Turn at the traffic light.
tráfico | traffic | n | el | Hay mucho tráfico. | There's a lot of traffic.
metro | underground / metre | n | el | Vamos en metro. | We're going by metro.
parada | stop (bus, tram) | n | la | ¿Dónde está la parada de autobús? | Where is the bus stop?
barco | boat / ship | n | el | Fuimos en barco. | We went by boat.
camión | truck | n | el; bus in Mexico | El camión es muy lento. | The truck is very slow.
gasolina | petrol / gas | n | la | Necesitamos gasolina. | We need petrol.
maleta | suitcase | n | la | Mi maleta no ha llegado. | My suitcase hasn't arrived.
pasaporte | passport | n | el | Su pasaporte, por favor. | Your passport, please.
vuelo | flight | n | el | El vuelo sale a las diez. | The flight leaves at ten.
salida | exit / departure | n | la | ¿Dónde está la salida? | Where is the exit?
llegada | arrival | n | la | La llegada es a las seis. | Arrival is at six.
retraso | delay | n | el | El tren tiene retraso. | The train is delayed.
playa | beach | n | la | Pasamos el día en la playa. | We spend the day at the beach.
edificio | building | n | el | Es un edificio antiguo. | It's an old building.
reservar | to book | verb | regular -ar | Quiero reservar una mesa. | I'd like to book a table.
perderse | to get lost | verb | me pierdo, te pierdes | Es fácil perderse aquí. | It's easy to get lost here.
cruzar | to cross | verb | crucé | Cruza la calle con cuidado. | Cross the street carefully.
conducir | to drive | verb | conduzco; manejar in Latin America | No sé conducir. | I can't drive.
`) },
{ id: "es_v26", title: "Clothes and money", sub: "Sizes, cards, receipts, discounts", gist: "Buying something, paying for it, and taking it back.",
  intro: "¿Me lo puedo probar? is 'can I try it on?'. Size is talla for clothes and número for shoes; tamaño is size in general.", rows: lgRows(`
camisa | shirt | n | la | La camisa está sucia. | The shirt is dirty.
falda | skirt | n | la | Lleva una falda azul. | She's wearing a blue skirt.
vestido | dress | n | el | Me gusta tu vestido. | I like your dress.
calcetín | sock | n | el, pl. calcetines | Me falta un calcetín. | I'm missing a sock.
abrigo | coat | n | el | Ponte el abrigo. | Put your coat on.
sombrero | hat | n | el | Lleva sombrero en verano. | He wears a hat in summer.
gorra | cap | n | la; gorro = woolly hat | La gorra es del equipo. | The cap is the team's.
guante | glove | n | el | Perdí un guante. | I lost a glove.
bufanda | scarf | n | la | Necesitas una bufanda. | You need a scarf.
gafas | glasses | n | las; lentes in Latin America | No veo sin gafas. | I can't see without glasses.
cinturón | belt | n | el, pl. cinturones | Abróchate el cinturón. | Fasten your seat belt.
talla | size (clothes) | n | la | ¿Qué talla usas? | What size do you wear?
tamaño | size (in general) | n | el | Es del mismo tamaño. | It's the same size.
tarjeta | card | n | la | ¿Puedo pagar con tarjeta? | Can I pay by card?
efectivo | cash | n | el; en efectivo | Solo aceptan efectivo. | They only take cash.
cambio | change | n | el; also exchange | Aquí tiene su cambio. | Here is your change.
recibo | receipt | n | el; also ticket in Spain | ¿Me da el recibo? | Can I have the receipt?
descuento | discount | n | el | Hay un descuento para estudiantes. | There's a student discount.
oferta | special offer | n | la | El queso está de oferta. | The cheese is on offer.
bolsa | bag (shopping) | n | la | ¿Necesita una bolsa? | Do you need a bag?
caja | box / checkout | n | la | Pague en la caja. | Pay at the checkout.
gastar | to spend (money) | verb | regular -ar; pasar for time | Gasto demasiado en café. | I spend too much on coffee.
ahorrar | to save (money) | verb | regular -ar | Quiero ahorrar para un viaje. | I want to save for a trip.
prestar | to lend | verb | pedir prestado = to borrow | ¿Me puedes prestar diez euros? | Can you lend me ten euros?
devolver | to give back / return | verb | devuelvo, devuelves | Quiero devolver esta camisa. | I'd like to return this shirt.
probarse | to try on | verb | me pruebo, te pruebas | ¿Quiere probarse los zapatos? | Would you like to try the shoes on?
moneda | coin / currency | n | la | ¿Tienes una moneda? | Do you have a coin?
gratis | free (no cost) | adj | never changes | La entrada es gratis. | Entry is free.
marca | brand / mark | n | la | Es una marca conocida. | It's a well-known brand.
`) },
{ id: "es_v27", title: "Saying and asking", sub: "Promise, complain, suggest, refuse", gist: "The verbs that report what people say, which is most of what we talk about.",
  intro: "Reporting a fact takes the indicative (dice que viene). Asking, suggesting, forbidding or allowing takes the subjunctive (sugiere que vengas).", rows: lgRows(`
responder | to reply | verb | regular -er; contestar is the same | No respondió a mi mensaje. | He didn't reply to my message.
repetir | to repeat | verb | repito, repites, repite | ¿Puede repetir, por favor? | Can you repeat, please?
prometer | to promise | verb | regular -er | Te lo prometo. | I promise you.
mentir | to lie | verb | miento, mientes, miente | No me gusta mentir. | I don't like lying.
quejarse | to complain | verb | me quejo, te quejas; quejarse de | Siempre se queja del frío. | He always complains about the cold.
gritar | to shout | verb | regular -ar | No tienes que gritar. | You don't have to shout.
saludar | to greet / say hello | verb | regular -ar | Saluda a tu madre. | Say hello to your mother.
despedirse | to say goodbye | verb | me despido, te despides | Vino a despedirse. | She came to say goodbye.
presentar | to introduce | verb | regular -ar | Te presento a mi hermana. | Let me introduce my sister.
invitar | to invite / treat | verb | regular -ar | Hoy invito yo. | It's on me today.
agradecer | to thank for | verb | agradezco, agradeces | Te agradezco la ayuda. | I'm grateful for your help.
describir | to describe | verb | past participle descrito | ¿Puedes describir al ladrón? | Can you describe the thief?
comparar | to compare | verb | regular -ar | No me compares con él. | Don't compare me with him.
recomendar | to recommend | verb | recomiendo, recomiendas | ¿Qué me recomienda? | What do you recommend?
sugerir | to suggest | verb | sugiero, sugieres | ¿Puedo sugerir algo? | Can I suggest something?
avisar | to let someone know / warn | verb | regular -ar | Avísame cuando llegues. | Let me know when you arrive.
prohibir | to forbid | verb | prohíbo, prohíbes | Está prohibido fumar. | Smoking is forbidden.
permitir | to allow | verb | regular -ir | No permiten perros. | They don't allow dogs.
aceptar | to accept | verb | regular -ar | ¿Aceptan tarjetas? | Do you accept cards?
rechazar | to reject / turn down | verb | rechacé | Rechazó la oferta. | She turned down the offer.
negar | to deny | verb | niego, niegas; negarse a = refuse to | No lo puedo negar. | I can't deny it.
admitir | to admit | verb | regular -ir | Tengo que admitir mi error. | I have to admit my mistake.
traducir | to translate | verb | traduzco; traduje | Es difícil traducir un poema. | It's hard to translate a poem.
pronunciar | to pronounce | verb | regular -ar | ¿Cómo se pronuncia? | How is it pronounced?
mencionar | to mention | verb | regular -ar | No quiso mencionar el precio. | He didn't want to mention the price.
charlar | to chat | verb | regular -ar; platicar in Mexico | Nos quedamos charlando. | We stayed chatting.
bromear | to joke | verb | broma = joke | ¡Estoy bromeando! | I'm joking!
convencer | to convince | verb | convenzo, convences | No me vas a convencer. | You're not going to convince me.
callarse | to be quiet | verb | me callo, te callas | Los niños no quieren callarse. | The children won't be quiet.
`) },
{ id: "es_v28", title: "Verbs that move and make", sub: "Build, break, throw, jump, sing", gist: "The physical verbs: easy to act out, so act them out.",
  intro: "Tocar does two jobs, touch and play an instrument; jugar is for games. Tirar is to throw and also to pull, so a door marked TIRE wants pulling.", rows: lgRows(`
construir | to build | verb | construyo, construyes | Van a construir un puente. | They're going to build a bridge.
romper | to break | verb | past participle roto | No quiero romper el vaso. | I don't want to break the glass.
arreglar | to fix / tidy | verb | regular -ar | ¿Puedes arreglar la bici? | Can you fix the bike?
cortar | to cut | verb | regular -ar | Voy a cortar el pan. | I'm going to cut the bread.
tirar | to throw away / pull | verb | regular -ar | No tires la comida. | Don't throw the food away.
empujar | to push | verb | regular -ar | Hay que empujar la puerta. | You have to push the door.
lanzar | to throw / launch | verb | lancé | Lanza la pelota. | Throw the ball.
atrapar | to catch | verb | regular -ar | El portero atrapa la pelota. | The goalkeeper catches the ball.
golpear | to hit | verb | regular -ar | Golpeó la mesa. | He hit the table.
saltar | to jump | verb | regular -ar | El gato salta al sofá. | The cat jumps onto the sofa.
nadar | to swim | verb | regular -ar | Aprendí a nadar en el lago. | I learned to swim in the lake.
bailar | to dance | verb | regular -ar | ¿Quieres bailar? | Do you want to dance?
cantar | to sing | verb | regular -ar | Canta en la ducha. | He sings in the shower.
reír | to laugh | verb | río, ríes, ríe; usually reírse | Me haces reír. | You make me laugh.
llorar | to cry | verb | regular -ar | El bebé no deja de llorar. | The baby won't stop crying.
sonreír | to smile | verb | sonrío, sonríes | Tienes que sonreír en la foto. | You have to smile in the photo.
tocar | to touch / play (music) | verb | toqué | No lo voy a tocar. | I'm not going to touch it.
mover | to move (something) | verb | muevo, mueves; mudarse = move house | ¿Me ayudas a mover la mesa? | Will you help me move the table?
levantar | to lift / raise | verb | regular -ar | No puedo levantar la caja. | I can't lift the box.
guardar | to keep / put away | verb | regular -ar; also save a file | Guarda el recibo. | Keep the receipt.
esconder | to hide | verb | regular -er | ¿Dónde puedo esconder el regalo? | Where can I hide the present?
llenar | to fill | verb | regular -ar | Hay que llenar la botella. | We need to fill the bottle.
crecer | to grow | verb | crezco, creces | La ciudad va a crecer. | The city is going to grow.
aumentar | to increase | verb | regular -ar | Los precios van a aumentar. | Prices are going to increase.
reducir | to reduce | verb | reduzco; reduje | Queremos reducir los gastos. | We want to cut the costs.
compartir | to share | verb | regular -ir | Podemos compartir un taxi. | We can share a taxi.
mezclar | to mix | verb | regular -ar | Mezcla los huevos y el azúcar. | Mix the eggs and the sugar.
dibujar | to draw | verb | regular -ar | Le gusta dibujar caballos. | She likes drawing horses.
volar | to fly | verb | vuelo, vuelas, vuela | Me da miedo volar. | I'm afraid of flying.
quemar | to burn | verb | regular -ar; quemarse for skin | Cuidado, te vas a quemar. | Careful, you'll burn yourself.
`) },
{ id: "es_v29", title: "More on body and health", sub: "Face, throat, cough, appointment", gist: "The rest of the body, and what to say at a clinic.",
  intro: "Use the article, not a possessive, with parts of the body: me duele la garganta, se rompió el brazo.", rows: lgRows(`
cara | face | n | la | Tienes buena cara hoy. | You look well today.
cuello | neck | n | el | Me duele el cuello. | My neck hurts.
hombro | shoulder | n | el | Se lesionó el hombro. | He injured his shoulder.
dedo | finger / toe | n | el | Me corté el dedo. | I cut my finger.
piel | skin | n | la | Tiene la piel seca. | Her skin is dry.
sangre | blood | n | la | Hay sangre en el hielo. | There's blood on the ice.
hueso | bone | n | el | El perro tiene un hueso. | The dog has a bone.
diente | tooth | n | el; muela = back tooth | Me lavo los dientes. | I brush my teeth.
lengua | tongue / language | n | la | Me quemé la lengua. | I burned my tongue.
músculo | muscle | n | el | Me duelen todos los músculos. | All my muscles hurt.
garganta | throat | n | la | Me duele la garganta. | I have a sore throat.
pecho | chest | n | el | Siente un dolor en el pecho. | He feels a pain in his chest.
tos | cough | n | la; toser = to cough | Tengo mucha tos. | I have a bad cough.
gripe | flu | n | la; gripa in Mexico | Está en cama con gripe. | She's in bed with flu.
dolor | pain | n | el | Tengo dolor de cabeza. | I have a headache.
herida | wound / cut | n | la | La herida no es grave. | The wound isn't serious.
receta | prescription / recipe | n | la | Necesita una receta médica. | You need a prescription.
pastilla | pill | n | la | Tome una pastilla al día. | Take one pill a day.
cita | appointment / date | n | la | Tengo cita con el médico. | I have a doctor's appointment.
tratamiento | treatment | n | el | El tratamiento dura un mes. | The treatment lasts a month.
embarazada | pregnant | adj | not 'embarrassed' | Mi hermana está embarazada. | My sister is pregnant.
peso | weight | n | el; also a currency | Quiero perder peso. | I want to lose weight.
grave | serious (illness, problem) | adj | graves | No es nada grave. | It's nothing serious.
respirar | to breathe | verb | regular -ar | Respire hondo. | Breathe deeply.
sudar | to sweat | verb | regular -ar | Sudo mucho cuando entreno. | I sweat a lot when I train.
cuidar | to take care of | verb | cuidarse = look after yourself | Tengo que cuidar a mi hermano. | I have to look after my brother.
curar | to cure / heal | verb | regular -ar | Este té lo cura todo. | This tea cures everything.
fumar | to smoke | verb | regular -ar | Dejó de fumar. | He stopped smoking.
urgencias | emergency room | n | las; also A&E | Lo llevaron a urgencias. | They took him to the emergency room.
`) },
{ id: "es_v30", title: "School, work and the screen", sub: "Degree, notes, contract, password", gist: "The desk half of the day: classes, jobs and the computer.",
  intro: "False friends: una carrera is a degree or a race, éxito is success (salida is exit), and suspender is to fail an exam in Spain.", rows: lgRows(`
carrera | degree / career / race | n | la | Estudia la carrera de derecho. | She's doing a law degree.
clase | class / lesson | n | la | Tengo clase a las diez. | I have class at ten.
aula | classroom | n | el aula, f. | El aula está vacía. | The classroom is empty.
apuntes | notes (from a class) | n | los | ¿Me prestas tus apuntes? | Will you lend me your notes?
lápiz | pencil | n | el, pl. lápices | Escribe con lápiz. | Write in pencil.
bolígrafo | pen | n | el; boli in Spain, pluma in Mexico | No tengo bolígrafo. | I don't have a pen.
papel | paper / role | n | el | Necesito una hoja de papel. | I need a sheet of paper.
página | page | n | la | Abrid el libro en la página diez. | Open your books at page ten.
aprobar | to pass (an exam) / approve | verb | apruebo, apruebas | Quiero aprobar el examen. | I want to pass the exam.
suspender | to fail (an exam) | verb | reprobar in Latin America | No quiero suspender otra vez. | I don't want to fail again.
enseñar | to teach / show | verb | regular -ar | Me va a enseñar a cocinar. | He's going to teach me to cook.
nota | mark / grade / note | n | la | Sacó una buena nota. | She got a good mark.
entrevista | interview | n | la | Mañana tengo una entrevista. | I have an interview tomorrow.
contrato | contract | n | el | Firmó el contrato. | He signed the contract.
empleo | job / employment | n | el | Busca empleo. | She's looking for a job.
desempleo | unemployment | n | el; paro in Spain | El desempleo ha bajado. | Unemployment has fallen.
horario | timetable / schedule | n | el | ¿Cuál es tu horario? | What's your schedule?
correo | mail / email | n | el | Te mando un correo. | I'll send you an email.
mensaje | message | n | el | Deja un mensaje. | Leave a message.
archivo | file | n | el | No puedo abrir el archivo. | I can't open the file.
pantalla | screen | n | la | La pantalla está rota. | The screen is broken.
contraseña | password | n | la | Olvidé mi contraseña. | I forgot my password.
red | network / net | n | la; redes sociales = social media | No hay red aquí. | There's no signal here.
éxito | success | n | el; not 'exit' | La fiesta fue un éxito. | The party was a success.
fracaso | failure | n | el | El proyecto fue un fracaso. | The project was a failure.
esfuerzo | effort | n | el | Vale la pena el esfuerzo. | It's worth the effort.
meta | goal / finish line | n | la | Mi meta es hablar bien. | My goal is to speak well.
proyecto | project | n | el | Trabajamos en un proyecto. | We're working on a project.
negocio | business | n | el | Abrió un negocio. | She opened a business.
fecha límite | deadline | n | la | La fecha límite es el lunes. | The deadline is Monday.
`) },
{ id: "es_v31", title: "Law, politics and the news", sub: "Rights, court, border, strike", gist: "What you need to follow the first five minutes of a news broadcast.",
  intro: "El derecho is law as a subject and a right you hold; la ley is one law. Derecho is also 'straight ahead' in much of Latin America.", rows: lgRows(`
ciudadano | citizen | n | el; ciudadana (f.) | Es ciudadano canadiense. | He's a Canadian citizen.
derecho | right / law (the subject) | n | el | Tenemos derecho a votar. | We have the right to vote.
libertad | freedom | n | la | Luchan por la libertad. | They fight for freedom.
igualdad | equality | n | la | La igualdad ante la ley. | Equality before the law.
justicia | justice | n | la | Pide justicia. | She's asking for justice.
delito | crime / offence | n | el | Robar es un delito. | Stealing is a crime.
ladrón | thief | n | el; ladrona (f.) | La policía busca al ladrón. | The police are looking for the thief.
cárcel | prison | n | la | Pasó dos años en la cárcel. | He spent two years in prison.
juez | judge | n | el / la, pl. jueces | El juez decidió ayer. | The judge decided yesterday.
abogado | lawyer | n | el; abogada (f.) | Necesito un abogado. | I need a lawyer.
testigo | witness | n | el / la | No hay testigos. | There are no witnesses.
presidente | president | n | el; presidenta (f.) | El presidente habló anoche. | The president spoke last night.
ministro | minister | n | el; ministra (f.) | El ministro no quiso contestar. | The minister refused to answer.
ejército | army | n | el | El ejército cruzó la frontera. | The army crossed the border.
soldado | soldier | n | el / la | Mi abuelo fue soldado. | My grandfather was a soldier.
frontera | border | n | la | La frontera está cerrada. | The border is closed.
inmigrante | immigrant | n | el / la | Mis abuelos eran inmigrantes. | My grandparents were immigrants.
población | population | n | la | La población crece. | The population is growing.
pobreza | poverty | n | la | La pobreza ha aumentado. | Poverty has increased.
huelga | strike (work) | n | la; paro in Latin America | Los médicos están en huelga. | The doctors are on strike.
manifestación | demonstration | n | la | Hubo una manifestación en la plaza. | There was a demonstration in the square.
crisis | crisis | n | la, same in the plural | El país está en crisis. | The country is in crisis.
acuerdo | agreement | n | el; estar de acuerdo = agree | Llegaron a un acuerdo. | They reached an agreement.
apoyo | support | n | el; apoyar = to support | Gracias por tu apoyo. | Thanks for your support.
seguridad | safety / security | n | la | La seguridad es lo primero. | Safety comes first.
peligro | danger | n | el; peligroso = dangerous | Está fuera de peligro. | He's out of danger.
informe | report | n | el | El informe sale mañana. | The report comes out tomorrow.
prensa | the press | n | la | La prensa publicó la noticia. | The press published the story.
anuncio | advert / announcement | n | el | Vi el anuncio en la tele. | I saw the advert on TV.
`) },
{ id: "es_v32", title: "Land, sea and weather", sub: "River, sand, fire, fog, wolf", gist: "The words for a walk outside and for the documentary about it.",
  intro: "La tierra is earth, land and soil; la Tierra is the planet. El campo is a field and the countryside.", rows: lgRows(`
isla | island | n | la | Cuba es una isla. | Cuba is an island.
costa | coast | n | la | Vivimos en la costa. | We live on the coast.
río | river | n | el | El río está helado. | The river is frozen.
valle | valley | n | el | El pueblo está en un valle. | The village is in a valley.
desierto | desert | n | el | En el desierto hace frío de noche. | It's cold in the desert at night.
selva | jungle | n | la | La selva está llena de vida. | The jungle is full of life.
campo | countryside / field | n | el | Mis tíos viven en el campo. | My aunt and uncle live in the country.
pueblo | village / town / people | n | el | Es un pueblo de mil habitantes. | It's a village of a thousand people.
hierba | grass | n | la; pasto, césped = lawn | La hierba está mojada. | The grass is wet.
hoja | leaf / sheet | n | la | Las hojas caen en otoño. | The leaves fall in autumn.
piedra | stone | n | la | La casa es de piedra. | The house is made of stone.
arena | sand | n | la | Hay arena en mis zapatos. | There's sand in my shoes.
tierra | earth / land / soil | n | la | La tierra está seca. | The ground is dry.
aire | air | n | el | Necesito aire fresco. | I need fresh air.
fuego | fire | n | el; incendio = a fire that destroys | El fuego está apagado. | The fire is out.
humo | smoke | n | el | Sale humo de la cocina. | Smoke is coming from the kitchen.
luna | moon | n | la; luna de miel = honeymoon | Hoy hay luna llena. | There's a full moon tonight.
tormenta | storm | n | la | Viene una tormenta. | A storm is coming.
niebla | fog | n | la | No se ve nada con la niebla. | You can't see anything in the fog.
terremoto | earthquake | n | el | Hubo un terremoto en Chile. | There was an earthquake in Chile.
incendio | fire (disaster) | n | el | El incendio duró tres días. | The fire lasted three days.
ola | wave | n | la | Las olas son enormes. | The waves are huge.
oso | bear | n | el | Vimos un oso en el bosque. | We saw a bear in the forest.
lobo | wolf | n | el | El lobo vive en grupo. | The wolf lives in groups.
vaca | cow | n | la | La vaca come hierba. | The cow eats grass.
conejo | rabbit | n | el | El conejo corre rápido. | The rabbit runs fast.
gallina | hen | n | la; gallo = rooster | La gallina puso un huevo. | The hen laid an egg.
mosca | fly | n | la; mosquito = mosquito | Hay una mosca en mi sopa. | There's a fly in my soup.
seco | dry | adj | seca | El clima es muy seco. | The climate is very dry.
mojado | wet | adj | mojada | Tengo los pies mojados. | My feet are wet.
`) },
{ id: "es_v33", title: "Feelings and character", sub: "Hope, shame, shy, stubborn", gist: "Describe a person past nice and funny, and say how you feel about them.",
  intro: "Character takes ser (es tímido), a mood takes estar (está celoso). Dar + noun is how feelings arrive: me da vergüenza, me da rabia.", rows: lgRows(`
alegría | joy | n | la | ¡Qué alegría verte! | What a joy to see you!
tristeza | sadness | n | la | Siente una gran tristeza. | She feels great sadness.
rabia | anger / rage | n | la; dar rabia = to infuriate | Me da rabia perder. | Losing makes me furious.
preocupación | worry | n | la | Entiendo tu preocupación. | I understand your concern.
esperanza | hope | n | la | No pierdas la esperanza. | Don't lose hope.
vergüenza | shame / embarrassment | n | la | Me da vergüenza cantar. | I'm embarrassed to sing.
envidia | envy | n | la | Tengo envidia de tus vacaciones. | I envy you your holiday.
confianza | trust / confidence | n | la | Tengo confianza en el equipo. | I have confidence in the team.
respeto | respect | n | el | Hay que tratarlos con respeto. | You must treat them with respect.
amistad | friendship | n | la | Es una amistad de muchos años. | It's a friendship of many years.
abrazo | hug | n | el | Dame un abrazo. | Give me a hug.
beso | kiss | n | el | Un beso a todos. | A kiss to everyone.
sorpresa | surprise | n | la | ¡Qué sorpresa! | What a surprise!
celoso | jealous | adj | celosa | Está celoso de su hermano. | He's jealous of his brother.
tímido | shy | adj | tímida | De niño era tímido. | As a child I was shy.
valiente | brave | adj | valientes | Fuiste muy valiente. | You were very brave.
honesto | honest | adj | honesta | Quiero ser honesto contigo. | I want to be honest with you.
perezoso | lazy | adj | perezosa; vago in Spain | Los domingos soy perezoso. | I'm lazy on Sundays.
trabajador | hard-working | adj | trabajadora | Es un chico muy trabajador. | He's a very hard-working boy.
generoso | generous | adj | generosa | Mi abuela es muy generosa. | My grandmother is very generous.
egoísta | selfish | adj | same for both genders | No seas egoísta. | Don't be selfish.
terco | stubborn | adj | terca | Mi padre es más terco que yo. | My father is more stubborn than me.
educado | polite | adj | educada; not 'educated' | Es un niño muy educado. | He's a very polite child.
sorprendido | surprised | adj | sorprendida | Estoy sorprendido. | I'm surprised.
preocuparse | to worry | verb | me preocupo, te preocupas | No tienes que preocuparte. | You don't have to worry.
enamorarse | to fall in love | verb | me enamoro; enamorarse de | Se enamoró de su vecina. | He fell in love with his neighbour.
perdonar | to forgive | verb | regular -ar | No te voy a perdonar. | I'm not going to forgive you.
disfrutar | to enjoy | verb | disfrutar de or with no preposition | Hay que disfrutar de la vida. | You have to enjoy life.
confiar | to trust | verb | confío, confías; confiar en | Puedes confiar en mí. | You can trust me.
`) },
{ id: "es_v34", title: "Making an argument", sub: "Cause, result, advantage, therefore", gist: "The words of an essay, a debate or a serious article. This is where B2 reading lives.",
  intro: "Lograr and conseguir both mean to manage to do something; realizar is to carry out, and to realise is darse cuenta de.", rows: lgRows(`
causa | cause | n | la; a causa de = because of | Nadie sabe la causa. | Nobody knows the cause.
consecuencia | consequence | n | la | Tiene que aceptar las consecuencias. | He has to accept the consequences.
ventaja | advantage | n | la | Es una gran ventaja. | It's a big advantage.
desventaja | disadvantage | n | la | La única desventaja es el precio. | The only disadvantage is the price.
resultado | result | n | el | El resultado fue tres a dos. | The result was three to two.
objetivo | objective / aim | n | el | El objetivo es ganar. | The aim is to win.
prueba | proof / test | n | la | No hay pruebas. | There is no proof.
conocimiento | knowledge | n | el | El conocimiento es poder. | Knowledge is power.
capacidad | ability / capacity | n | la | Tiene capacidad para aprender. | She has the ability to learn.
nivel | level | n | el | ¿Qué nivel de español tienes? | What's your level of Spanish?
paso | step | n | el | Es el primer paso. | It's the first step.
decisión | decision | n | la | Fue una decisión difícil. | It was a difficult decision.
oportunidad | opportunity | n | la | Dame otra oportunidad. | Give me another chance.
posibilidad | possibility | n | la | Hay dos posibilidades. | There are two possibilities.
necesidad | need | n | la | No hay necesidad de gritar. | There's no need to shout.
propuesta | proposal | n | la | Rechazaron la propuesta. | They rejected the proposal.
conclusión | conclusion | n | la | Llegué a otra conclusión. | I came to another conclusion.
argumento | argument (reasoning) / plot | n | el; discusión = a quarrel | Es un buen argumento. | It's a good argument.
suponer | to suppose | verb | supongo, supones | Supongo que sí. | I suppose so.
darse cuenta de | to realise | verb | me doy cuenta, te das cuenta | Quiero darme cuenta de mis errores. | I want to notice my mistakes.
lograr | to achieve / manage to | verb | regular -ar; also conseguir | Quiero lograr mis metas. | I want to achieve my goals.
evitar | to avoid | verb | regular -ar | Hay que evitar el centro. | You should avoid the centre.
depender de | to depend on | verb | depende = it depends | No quiero depender de nadie. | I don't want to depend on anyone.
demostrar | to prove / demonstrate | verb | demuestro, demuestras | No lo pueden demostrar. | They can't prove it.
considerar | to consider | verb | regular -ar | Debemos considerar otra opción. | We should consider another option.
sin duda | without a doubt | phrase |  | Es, sin duda, la mejor. | She is, without a doubt, the best.
por lo tanto | consequently (formal) | phrase | por eso in speech | Llueve; por lo tanto, no jugamos. | It's raining; therefore we're not playing.
es decir | that is to say | phrase |  | Vuelve en un mes, es decir, en mayo. | He's back in a month, that is, in May.
por un lado | on the one hand | phrase | por otro lado = on the other | Por un lado, es barato. | On the one hand, it's cheap.
en cuanto a | as for / regarding | phrase |  | En cuanto a la comida, es excelente. | As for the food, it's excellent.
`) }
];
ES_WORDS.forEach(function (s) { ES_VOCAB[s.id] = s.rows; });

if (typeof module !== "undefined") module.exports = { ES_WORDS: ES_WORDS };
