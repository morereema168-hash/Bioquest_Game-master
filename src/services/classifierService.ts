import { Platform } from 'react-native';
import {
  AutoClassifyOutcome,
  BiologicalFeatures,
  CaptureCategoryInput,
  ClassificationResult,
  NomenclatureCode,
  NomenclatureInfo,
  SpeciesCategory,
  TaxonomicRanks,
} from '../types';

const PLANTNET_ENDPOINT = 'https://my-api.plantnet.org/v2/identify/all';
const INSECTID_ENDPOINT =
  'https://insect.kindwise.com/api/v1/identification?details=common_names,description,taxonomy,url';
const REQUEST_TIMEOUT_MS = 20000;
const BIOCLIP_TIMEOUT_MS = 20000;

const TRIAGE_MIN_CONFIDENCE = 0.35;
const FINAL_MIN_CONFIDENCE = 0.25;

const NON_SPECIES_TRIAGE_LABEL =
  'other object, screen, person, or background';

const TRIAGE_LABELS = [
  'plant or flower',
  'insect or bug',
  'animal or bird',
  NON_SPECIES_TRIAGE_LABEL,
] as const;

interface KnownVertebrateEntry {
  commonName: string;
  scientificName: string;
  className: string;
  order: string;
  family: string;
  category: 'Animal' | 'Bird';
}

const KNOWN_ANIMAL_BIRD_TAXONOMY: Record<string, KnownVertebrateEntry> = {
  // Big Cats & Carnivores
  tiger: { commonName: 'Tiger', scientificName: 'Panthera tigris', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  lion: { commonName: 'Lion', scientificName: 'Panthera leo', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  leopard: { commonName: 'Leopard', scientificName: 'Panthera pardus', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  cheetah: { commonName: 'Cheetah', scientificName: 'Acinonyx jubatus', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  jaguar: { commonName: 'Jaguar', scientificName: 'Panthera onca', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  panther: { commonName: 'Black Panther', scientificName: 'Panthera pardus', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  'snow leopard': { commonName: 'Snow Leopard', scientificName: 'Panthera uncia', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  cougar: { commonName: 'Cougar', scientificName: 'Puma concolor', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },

  // Domestic & Common Mammals
  dog: { commonName: 'Domestic Dog', scientificName: 'Canis lupus familiaris', className: 'Mammalia', order: 'Carnivora', family: 'Canidae', category: 'Animal' },
  puppy: { commonName: 'Puppy (Domestic Dog)', scientificName: 'Canis lupus familiaris', className: 'Mammalia', order: 'Carnivora', family: 'Canidae', category: 'Animal' },
  cat: { commonName: 'Domestic Cat', scientificName: 'Felis catus', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  kitten: { commonName: 'Kitten (Domestic Cat)', scientificName: 'Felis catus', className: 'Mammalia', order: 'Carnivora', family: 'Felidae', category: 'Animal' },
  cow: { commonName: 'Cattle', scientificName: 'Bos taurus', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  bull: { commonName: 'Bull (Cattle)', scientificName: 'Bos taurus', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  buffalo: { commonName: 'Water Buffalo', scientificName: 'Bubalus bubalis', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  'water buffalo': { commonName: 'Water Buffalo', scientificName: 'Bubalus bubalis', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  goat: { commonName: 'Domestic Goat', scientificName: 'Capra hircus', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  sheep: { commonName: 'Domestic Sheep', scientificName: 'Ovis aries', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  horse: { commonName: 'Horse', scientificName: 'Equus ferus caballus', className: 'Mammalia', order: 'Perissodactyla', family: 'Equidae', category: 'Animal' },
  donkey: { commonName: 'Donkey', scientificName: 'Equus africanus asinus', className: 'Mammalia', order: 'Perissodactyla', family: 'Equidae', category: 'Animal' },
  pig: { commonName: 'Domestic Pig', scientificName: 'Sus domesticus', className: 'Mammalia', order: 'Artiodactyla', family: 'Suidae', category: 'Animal' },
  camel: { commonName: 'Dromedary Camel', scientificName: 'Camelus dromedarius', className: 'Mammalia', order: 'Artiodactyla', family: 'Camelidae', category: 'Animal' },

  // Primates & Wild Mammals
  monkey: { commonName: 'Macaque Monkey', scientificName: 'Macaca mulatta', className: 'Mammalia', order: 'Primates', family: 'Cercopithecidae', category: 'Animal' },
  macaque: { commonName: 'Bonnet / Rhesus Macaque', scientificName: 'Macaca radiata', className: 'Mammalia', order: 'Primates', family: 'Cercopithecidae', category: 'Animal' },
  'rhesus macaque': { commonName: 'Rhesus Macaque', scientificName: 'Macaca mulatta', className: 'Mammalia', order: 'Primates', family: 'Cercopithecidae', category: 'Animal' },
  langur: { commonName: 'Gray Langur', scientificName: 'Semnopithecus entellus', className: 'Mammalia', order: 'Primates', family: 'Cercopithecidae', category: 'Animal' },
  baboon: { commonName: 'Olive Baboon', scientificName: 'Papio anubis', className: 'Mammalia', order: 'Primates', family: 'Cercopithecidae', category: 'Animal' },
  chimpanzee: { commonName: 'Chimpanzee', scientificName: 'Pan troglodytes', className: 'Mammalia', order: 'Primates', family: 'Hominidae', category: 'Animal' },
  gorilla: { commonName: 'Western Gorilla', scientificName: 'Gorilla gorilla', className: 'Mammalia', order: 'Primates', family: 'Hominidae', category: 'Animal' },
  elephant: { commonName: 'Asian Elephant', scientificName: 'Elephas maximus', className: 'Mammalia', order: 'Proboscidea', family: 'Elephantidae', category: 'Animal' },
  rhinoceros: { commonName: 'Indian Rhinoceros', scientificName: 'Rhinoceros unicornis', className: 'Mammalia', order: 'Perissodactyla', family: 'Rhinocerotidae', category: 'Animal' },
  hippopotamus: { commonName: 'Hippopotamus', scientificName: 'Hippopotamus amphibius', className: 'Mammalia', order: 'Artiodactyla', family: 'Hippopotamidae', category: 'Animal' },
  giraffe: { commonName: 'Giraffe', scientificName: 'Giraffa camelopardalis', className: 'Mammalia', order: 'Artiodactyla', family: 'Giraffidae', category: 'Animal' },
  zebra: { commonName: 'Plains Zebra', scientificName: 'Equus quagga', className: 'Mammalia', order: 'Perissodactyla', family: 'Equidae', category: 'Animal' },
  deer: { commonName: 'Deer', scientificName: 'Cervus elaphus', className: 'Mammalia', order: 'Artiodactyla', family: 'Cervidae', category: 'Animal' },
  'spotted deer': { commonName: 'Chital (Spotted Deer)', scientificName: 'Axis axis', className: 'Mammalia', order: 'Artiodactyla', family: 'Cervidae', category: 'Animal' },
  'sambar deer': { commonName: 'Sambar Deer', scientificName: 'Rusa unicolor', className: 'Mammalia', order: 'Artiodactyla', family: 'Cervidae', category: 'Animal' },
  blackbuck: { commonName: 'Blackbuck', scientificName: 'Antilope cervicapra', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  antelope: { commonName: 'Antelope', scientificName: 'Antilope cervicapra', className: 'Mammalia', order: 'Artiodactyla', family: 'Bovidae', category: 'Animal' },
  fox: { commonName: 'Red Fox', scientificName: 'Vulpes vulpes', className: 'Mammalia', order: 'Carnivora', family: 'Canidae', category: 'Animal' },
  wolf: { commonName: 'Gray Wolf', scientificName: 'Canis lupus', className: 'Mammalia', order: 'Carnivora', family: 'Canidae', category: 'Animal' },
  jackal: { commonName: 'Golden Jackal', scientificName: 'Canis aureus', className: 'Mammalia', order: 'Carnivora', family: 'Canidae', category: 'Animal' },
  hyena: { commonName: 'Striped Hyena', scientificName: 'Hyaena hyaena', className: 'Mammalia', order: 'Carnivora', family: 'Hyaenidae', category: 'Animal' },
  bear: { commonName: 'Brown Bear', scientificName: 'Ursus arctos', className: 'Mammalia', order: 'Carnivora', family: 'Ursidae', category: 'Animal' },
  'sloth bear': { commonName: 'Sloth Bear', scientificName: 'Melursus ursinus', className: 'Mammalia', order: 'Carnivora', family: 'Ursidae', category: 'Animal' },
  'giant panda': { commonName: 'Giant Panda', scientificName: 'Ailuropoda melanoleuca', className: 'Mammalia', order: 'Carnivora', family: 'Ursidae', category: 'Animal' },
  koala: { commonName: 'Koala', scientificName: 'Phascolarctos cinereus', className: 'Mammalia', order: 'Diprotodontia', family: 'Phascolarctidae', category: 'Animal' },
  kangaroo: { commonName: 'Red Kangaroo', scientificName: 'Osphranter rufus', className: 'Mammalia', order: 'Diprotodontia', family: 'Macropodidae', category: 'Animal' },
  rabbit: { commonName: 'European Rabbit', scientificName: 'Oryctolagus cuniculus', className: 'Mammalia', order: 'Lagomorpha', family: 'Leporidae', category: 'Animal' },
  hare: { commonName: 'Indian Hare', scientificName: 'Lepus nigricollis', className: 'Mammalia', order: 'Lagomorpha', family: 'Leporidae', category: 'Animal' },
  squirrel: { commonName: 'Palm / Tree Squirrel', scientificName: 'Funambulus palmarum', className: 'Mammalia', order: 'Rodentia', family: 'Sciuridae', category: 'Animal' },
  chipmunk: { commonName: 'Eastern Chipmunk', scientificName: 'Tamias striatus', className: 'Mammalia', order: 'Rodentia', family: 'Sciuridae', category: 'Animal' },
  rat: { commonName: 'Brown Rat', scientificName: 'Rattus norvegicus', className: 'Mammalia', order: 'Rodentia', family: 'Muridae', category: 'Animal' },
  mouse: { commonName: 'House Mouse', scientificName: 'Mus musculus', className: 'Mammalia', order: 'Rodentia', family: 'Muridae', category: 'Animal' },
  porcupine: { commonName: 'Indian Crested Porcupine', scientificName: 'Hystrix indica', className: 'Mammalia', order: 'Rodentia', family: 'Hystricidae', category: 'Animal' },
  hedgehog: { commonName: 'Hedgehog', scientificName: 'Erinaceus europaeus', className: 'Mammalia', order: 'Eulipotyphla', family: 'Erinaceidae', category: 'Animal' },
  mongoose: { commonName: 'Indian Gray Mongoose', scientificName: 'Urva edwardsii', className: 'Mammalia', order: 'Carnivora', family: 'Herpestidae', category: 'Animal' },
  otter: { commonName: 'Smooth-coated Otter', scientificName: 'Lutrogale perspicillata', className: 'Mammalia', order: 'Carnivora', family: 'Mustelidae', category: 'Animal' },
  bat: { commonName: 'Fruit Bat', scientificName: 'Pteropus giganteus', className: 'Mammalia', order: 'Chiroptera', family: 'Pteropodidae', category: 'Animal' },
  dolphin: { commonName: 'Bottlenose Dolphin', scientificName: 'Tursiops truncatus', className: 'Mammalia', order: 'Artiodactyla', family: 'Delphinidae', category: 'Animal' },
  whale: { commonName: 'Humpback Whale', scientificName: 'Megaptera novaeangliae', className: 'Mammalia', order: 'Artiodactyla', family: 'Balaenopteridae', category: 'Animal' },
  seal: { commonName: 'Harbor Seal', scientificName: 'Phoca vitulina', className: 'Mammalia', order: 'Carnivora', family: 'Phocidae', category: 'Animal' },

  // Reptiles & Amphibians
  lizard: { commonName: 'Oriental Garden Lizard', scientificName: 'Calotes versicolor', className: 'Reptilia', order: 'Squamata', family: 'Agamidae', category: 'Animal' },
  'garden lizard': { commonName: 'Oriental Garden Lizard', scientificName: 'Calotes versicolor', className: 'Reptilia', order: 'Squamata', family: 'Agamidae', category: 'Animal' },
  'monitor lizard': { commonName: 'Bengal Monitor Lizard', scientificName: 'Varanus bengalensis', className: 'Reptilia', order: 'Squamata', family: 'Varanidae', category: 'Animal' },
  gecko: { commonName: 'Asian House Gecko', scientificName: 'Hemidactylus frenatus', className: 'Reptilia', order: 'Squamata', family: 'Gekkonidae', category: 'Animal' },
  chameleon: { commonName: 'Indian Chameleon', scientificName: 'Chamaeleo zeylanicus', className: 'Reptilia', order: 'Squamata', family: 'Chamaeleonidae', category: 'Animal' },
  iguana: { commonName: 'Green Iguana', scientificName: 'Iguana iguana', className: 'Reptilia', order: 'Squamata', family: 'Iguanidae', category: 'Animal' },
  snake: { commonName: 'Indian Rat Snake', scientificName: 'Ptyas mucosa', className: 'Reptilia', order: 'Squamata', family: 'Colubridae', category: 'Animal' },
  cobra: { commonName: 'Indian Cobra', scientificName: 'Naja naja', className: 'Reptilia', order: 'Squamata', family: 'Elapidae', category: 'Animal' },
  'king cobra': { commonName: 'King Cobra', scientificName: 'Ophiophagus hannah', className: 'Reptilia', order: 'Squamata', family: 'Elapidae', category: 'Animal' },
  python: { commonName: 'Indian Rock Python', scientificName: 'Python molurus', className: 'Reptilia', order: 'Squamata', family: 'Pythonidae', category: 'Animal' },
  viper: { commonName: "Russell's Viper", scientificName: 'Daboia russelii', className: 'Reptilia', order: 'Squamata', family: 'Viperidae', category: 'Animal' },
  crocodile: { commonName: 'Mugger Crocodile', scientificName: 'Crocodylus palustris', className: 'Reptilia', order: 'Crocodilia', family: 'Crocodylidae', category: 'Animal' },
  alligator: { commonName: 'American Alligator', scientificName: 'Alligator mississippiensis', className: 'Reptilia', order: 'Crocodilia', family: 'Alligatoridae', category: 'Animal' },
  turtle: { commonName: 'Green Sea Turtle', scientificName: 'Chelonia mydas', className: 'Reptilia', order: 'Testudines', family: 'Cheloniidae', category: 'Animal' },
  tortoise: { commonName: 'Indian Star Tortoise', scientificName: 'Geochelone elegans', className: 'Reptilia', order: 'Testudines', family: 'Testudinidae', category: 'Animal' },
  frog: { commonName: 'Indian Bullfrog', scientificName: 'Hoplobatrachus tigerinus', className: 'Amphibia', order: 'Anura', family: 'Dicroglossidae', category: 'Animal' },
  'tree frog': { commonName: 'Common Tree Frog', scientificName: 'Polypedates maculatus', className: 'Amphibia', order: 'Anura', family: 'Rhacophoridae', category: 'Animal' },
  toad: { commonName: 'Asian Common Toad', scientificName: 'Duttaphrynus melanostictus', className: 'Amphibia', order: 'Anura', family: 'Bufonidae', category: 'Animal' },
  salamander: { commonName: 'Fire Salamander', scientificName: 'Salamandra salamandra', className: 'Amphibia', order: 'Urodela', family: 'Salamandridae', category: 'Animal' },

  // Birds
  peacock: { commonName: 'Indian Peafowl (Peacock)', scientificName: 'Pavo cristatus', className: 'Aves', order: 'Galliformes', family: 'Phasianidae', category: 'Bird' },
  sparrow: { commonName: 'House Sparrow', scientificName: 'Passer domesticus', className: 'Aves', order: 'Passeriformes', family: 'Passeridae', category: 'Bird' },
  pigeon: { commonName: 'Rock Pigeon', scientificName: 'Columba livia', className: 'Aves', order: 'Columbiformes', family: 'Columbidae', category: 'Bird' },
  'rock dove': { commonName: 'Rock Dove', scientificName: 'Columba livia', className: 'Aves', order: 'Columbiformes', family: 'Columbidae', category: 'Bird' },
  dove: { commonName: 'Spotted Dove', scientificName: 'Spilopelia chinensis', className: 'Aves', order: 'Columbiformes', family: 'Columbidae', category: 'Bird' },
  crow: { commonName: 'House Crow', scientificName: 'Corvus splendens', className: 'Aves', order: 'Passeriformes', family: 'Corvidae', category: 'Bird' },
  raven: { commonName: 'Common Raven', scientificName: 'Corvus corax', className: 'Aves', order: 'Passeriformes', family: 'Corvidae', category: 'Bird' },
  parrot: { commonName: 'Parrot', scientificName: 'Psittacula krameri', className: 'Aves', order: 'Psittaciformes', family: 'Psittaculidae', category: 'Bird' },
  parakeet: { commonName: 'Rose-ringed Parakeet', scientificName: 'Psittacula krameri', className: 'Aves', order: 'Psittaciformes', family: 'Psittaculidae', category: 'Bird' },
  cockatoo: { commonName: 'Sulphur-crested Cockatoo', scientificName: 'Cacatua galerita', className: 'Aves', order: 'Psittaciformes', family: 'Cacatuidae', category: 'Bird' },
  macaw: { commonName: 'Scarlet Macaw', scientificName: 'Ara macao', className: 'Aves', order: 'Psittaciformes', family: 'Psittacidae', category: 'Bird' },
  eagle: { commonName: 'Golden Eagle', scientificName: 'Aquila chrysaetos', className: 'Aves', order: 'Accipitriformes', family: 'Accipitridae', category: 'Bird' },
  hawk: { commonName: 'Red-tailed Hawk', scientificName: 'Buteo jamaicensis', className: 'Aves', order: 'Accipitriformes', family: 'Accipitridae', category: 'Bird' },
  falcon: { commonName: 'Peregrine Falcon', scientificName: 'Falco peregrinus', className: 'Aves', order: 'Falconiformes', family: 'Falconidae', category: 'Bird' },
  owl: { commonName: 'Barn Owl', scientificName: 'Tyto alba', className: 'Aves', order: 'Strigiformes', family: 'Tytonidae', category: 'Bird' },
  'spotted owlet': { commonName: 'Spotted Owlet', scientificName: 'Athene brama', className: 'Aves', order: 'Strigiformes', family: 'Strigidae', category: 'Bird' },
  kite: { commonName: 'Black Kite', scientificName: 'Milvus migrans', className: 'Aves', order: 'Accipitriformes', family: 'Accipitridae', category: 'Bird' },
  'brahminy kite': { commonName: 'Brahminy Kite', scientificName: 'Haliastur indus', className: 'Aves', order: 'Accipitriformes', family: 'Accipitridae', category: 'Bird' },
  vulture: { commonName: 'Indian Vulture', scientificName: 'Gyps indicus', className: 'Aves', order: 'Accipitriformes', family: 'Accipitridae', category: 'Bird' },
  myna: { commonName: 'Common Myna', scientificName: 'Acridotheres tristis', className: 'Aves', order: 'Passeriformes', family: 'Sturnidae', category: 'Bird' },
  bulbul: { commonName: 'Red-vented Bulbul', scientificName: 'Pycnonotus cafer', className: 'Aves', order: 'Passeriformes', family: 'Pycnonotidae', category: 'Bird' },
  kingfisher: { commonName: 'White-throated Kingfisher', scientificName: 'Halcyon smyrnensis', className: 'Aves', order: 'Coraciiformes', family: 'Alcedinidae', category: 'Bird' },
  flamingo: { commonName: 'Greater Flamingo', scientificName: 'Phoenicopterus roseus', className: 'Aves', order: 'Phoenicopteriformes', family: 'Phoenicopteridae', category: 'Bird' },
  crane: { commonName: 'Sarus Crane', scientificName: 'Antigone antigone', className: 'Aves', order: 'Gruiformes', family: 'Gruidae', category: 'Bird' },
  heron: { commonName: 'Indian Pond Heron', scientificName: 'Ardeola grayii', className: 'Aves', order: 'Pelecaniformes', family: 'Ardeidae', category: 'Bird' },
  egret: { commonName: 'Cattle Egret', scientificName: 'Bubulcus ibis', className: 'Aves', order: 'Pelecaniformes', family: 'Ardeidae', category: 'Bird' },
  stork: { commonName: 'Painted Stork', scientificName: 'Mycteria leucocephala', className: 'Aves', order: 'Ciconiiformes', family: 'Ciconiidae', category: 'Bird' },
  ibis: { commonName: 'Black-headed Ibis', scientificName: 'Threskiornis melanocephalus', className: 'Aves', order: 'Pelecaniformes', family: 'Threskiornithidae', category: 'Bird' },
  pelican: { commonName: 'Spot-billed Pelican', scientificName: 'Pelecanus philippensis', className: 'Aves', order: 'Pelecaniformes', family: 'Pelecanidae', category: 'Bird' },
  cormorant: { commonName: 'Little Cormorant', scientificName: 'Microcarbo niger', className: 'Aves', order: 'Suliformes', family: 'Phalacrocoracidae', category: 'Bird' },
  duck: { commonName: 'Mallard Duck', scientificName: 'Anas platyrhynchos', className: 'Aves', order: 'Anseriformes', family: 'Anatidae', category: 'Bird' },
  swan: { commonName: 'Mute Swan', scientificName: 'Cygnus olor', className: 'Aves', order: 'Anseriformes', family: 'Anatidae', category: 'Bird' },
  goose: { commonName: 'Greylag Goose', scientificName: 'Anser anser', className: 'Aves', order: 'Anseriformes', family: 'Anatidae', category: 'Bird' },
  penguin: { commonName: 'Emperor Penguin', scientificName: 'Aptenodytes forsteri', className: 'Aves', order: 'Sphenisciformes', family: 'Spheniscidae', category: 'Bird' },
  ostrich: { commonName: 'Common Ostrich', scientificName: 'Struthio camelus', className: 'Aves', order: 'Struthioniformes', family: 'Struthionidae', category: 'Bird' },
  woodpecker: { commonName: 'Black-rumped Flameback Woodpecker', scientificName: 'Dinopium benghalense', className: 'Aves', order: 'Piciformes', family: 'Picidae', category: 'Bird' },
  cuckoo: { commonName: 'Asian Koel (Cuckoo)', scientificName: 'Eudynamys scolopaceus', className: 'Aves', order: 'Cuculiformes', family: 'Cuculidae', category: 'Bird' },
  sunbird: { commonName: 'Purple Sunbird', scientificName: 'Cinnyris asiaticus', className: 'Aves', order: 'Passeriformes', family: 'Nectariniidae', category: 'Bird' },
  hornbill: { commonName: 'Great Hornbill', scientificName: 'Buceros bicornis', className: 'Aves', order: 'Bucerotiformes', family: 'Bucerotidae', category: 'Bird' },
  robin: { commonName: 'Indian Robin', scientificName: 'Copsychus fulicatus', className: 'Aves', order: 'Passeriformes', family: 'Muscicapidae', category: 'Bird' },
  'magpie robin': { commonName: 'Oriental Magpie-Robin', scientificName: 'Copsychus saularis', className: 'Aves', order: 'Passeriformes', family: 'Muscicapidae', category: 'Bird' },
  drongo: { commonName: 'Black Drongo', scientificName: 'Dicrurus macrocercus', className: 'Aves', order: 'Passeriformes', family: 'Dicruridae', category: 'Bird' },
  hoopoe: { commonName: 'Eurasian Hoopoe', scientificName: 'Upupa epops', className: 'Aves', order: 'Bucerotiformes', family: 'Upupidae', category: 'Bird' },
  'bee-eater': { commonName: 'Asian Green Bee-eater', scientificName: 'Merops orientalis', className: 'Aves', order: 'Coraciiformes', family: 'Meropidae', category: 'Bird' },
  seagull: { commonName: 'Brown-headed Gull', scientificName: 'Chroicocephalus brunnicephalus', className: 'Aves', order: 'Charadriiformes', family: 'Laridae', category: 'Bird' },
  chicken: { commonName: 'Red Junglefowl (Chicken)', scientificName: 'Gallus gallus domesticus', className: 'Aves', order: 'Galliformes', family: 'Phasianidae', category: 'Bird' },
  rooster: { commonName: 'Rooster (Domestic Fowl)', scientificName: 'Gallus gallus domesticus', className: 'Aves', order: 'Galliformes', family: 'Phasianidae', category: 'Bird' },
};

const ANIMAL_BIRD_LABELS: readonly string[] = Object.keys(
  KNOWN_ANIMAL_BIRD_TAXONOMY
);

const BIRD_LABELS: readonly string[] = ANIMAL_BIRD_LABELS.filter(
  (label) => KNOWN_ANIMAL_BIRD_TAXONOMY[label].category === 'Bird'
);

const ANIMAL_LABELS: readonly string[] = ANIMAL_BIRD_LABELS.filter(
  (label) => KNOWN_ANIMAL_BIRD_TAXONOMY[label].category === 'Animal'
);

export function getProviderLabelForCategory(
  category: CaptureCategoryInput
): string {
  if (category === 'plant') return 'Pl@ntNet (Live)';
  if (category === 'insect') return 'Insect.id (Live)';
  return 'BioCLIP (Local)';
}

const NO_SPECIES_DETECTED_MESSAGE =
  'No plant, insect, bird, or animal detected. Please try again with a clearer photo.';
const LOW_CONFIDENCE_MESSAGE =
  'Nothing clearly identified. Please try again with a closer photo.';
const BIOCLIP_OFFLINE_ERROR =
  'BioCLIP server offline — animal/bird scanning unavailable.';

interface PlantNetSpecies {
  scientificNameWithoutAuthor?: string;
  scientificName?: string;
  commonNames?: string[];
  genus?: { scientificNameWithoutAuthor?: string };
  family?: { scientificNameWithoutAuthor?: string };
}

interface PlantNetResultItem {
  score: number;
  species: PlantNetSpecies;
}

interface PlantNetResponse {
  bestMatch?: string;
  results?: PlantNetResultItem[];
}

interface InsectIdTaxonomy {
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
}

interface InsectIdSuggestion {
  name?: string;
  probability?: number;
  details?: {
    common_names?: string[];
    description?: { value?: string } | string;
    taxonomy?: InsectIdTaxonomy;
    synonyms?: string[];
    url?: string;
  };
}

interface InsectIdResponse {
  result?: {
    is_insect?: {
      binary?: boolean;
      probability?: number;
    };
    classification?: {
      suggestions?: InsectIdSuggestion[];
    };
  };
  suggestions?: InsectIdSuggestion[];
}

interface BioClipPrediction {
  label: string;
  score: number;
}

interface BioClipResponse {
  predictions?: BioClipPrediction[];
}

function normalizeScore(rawScore: number | undefined): number {
  if (typeof rawScore !== 'number' || Number.isNaN(rawScore)) return 0;
  return rawScore > 1 ? rawScore / 100 : rawScore;
}

export function buildFallbackTaxonomy(
  binomialName: string,
  category: SpeciesCategory,
  familyOverride?: string,
  genusOverride?: string
): TaxonomicRanks {
  const parts = binomialName.trim().split(/\s+/);
  const inferredGenus = genusOverride || parts[0] || 'Unknown';

  if (category === 'Plant') {
    return {
      domain: 'Eukarya',
      kingdom: 'Plantae',
      phylumOrDivision: 'Tracheophyta (Reference data)',
      class: 'Magnoliopsida (Reference data)',
      order: 'Reference data (not returned by Pl@ntNet)',
      family: familyOverride || 'Reference data',
      genus: inferredGenus,
      species: binomialName,
      subRanks: 'Not visually verified from photo',
    };
  }

  return {
    domain: 'Eukarya',
    kingdom: 'Animalia',
    phylumOrDivision:
      category === 'Insect'
        ? 'Arthropoda (Reference data)'
        : 'Chordata (Reference data)',
    class:
      category === 'Bird'
        ? 'Aves (Reference data)'
        : category === 'Insect'
          ? 'Insecta (Reference data)'
          : 'Mammalia / Vertebrata (Reference data)',
    order: 'Reference data',
    family: familyOverride || 'Reference data',
    genus: inferredGenus,
    species: binomialName,
    subRanks: 'Not visually verified from photo',
  };
}

export function buildFallbackNomenclature(
  category: SpeciesCategory,
  synonyms?: string[],
  typeNoteOverride?: string
): NomenclatureInfo {
  const code: NomenclatureCode = category === 'Plant' ? 'ICN' : 'ICZN';
  return {
    code,
    synonyms:
      synonyms && synonyms.length > 0
        ? synonyms
        : [
            category === 'Plant'
              ? 'Reference data — verify full synonymy in IPNI / POWO'
              : 'Reference data — verify full synonymy in Catalogue of Life',
          ],
    typeSpecimenNote:
      typeNoteOverride ??
      (category === 'Plant'
        ? 'Not visually verified — herbarium voucher / holotype archived in reference collections.'
        : 'Not visually verified — museum type specimen archived in zoological collections.'),
  };
}

export function buildFallbackBiologicalFeatures(
  category: SpeciesCategory,
  descriptionSnippet?: string
): BiologicalFeatures {
  if (category === 'Plant') {
    return {
      morphologyAndAnatomy:
        descriptionSnippet ||
        'Observed vascular plant structures (foliage, stems, bracts, or floral parts visible in capture). Detailed microscopic anatomy not visually verified.',
      cellAndTissueOrganization:
        'Reference data — Eukaryotic multicellular plant tissues with cellulose cell walls, central vacuoles, and plastids.',
      geneticsAndMolecular:
        'Not visually verified — DNA barcoding (rbcL, matK, ITS) required for molecular confirmation.',
      evolutionaryHistory:
        'Reference data — Vascular land plant lineage (Tracheophyta / Viridiplantae).',
      developmentalTraits:
        'Reference data — Apical meristem growth with alternation of generations and dominant sporophyte phase.',
      reproductionAndInterbreeding:
        'Reference data — Sexual reproduction via pollen/ovules or vegetative propagation; hybridization propensity varies by genus.',
      ecologyAndPhysiology:
        'Reference data — Oxygenic photoautotroph; adapts transpiration and nutrient uptake to local urban microhabitats.',
    };
  }

  if (category === 'Insect') {
    return {
      morphologyAndAnatomy:
        descriptionSnippet ||
        'Observed arthropod body plan (segmented head, thorax, abdomen, chitinous exoskeleton, antennae, or wings visible in capture).',
      cellAndTissueOrganization:
        'Reference data — Eukaryotic arthropod tissues with striated flight/leg musculature, hemocoel, and tracheal spiracle network.',
      geneticsAndMolecular:
        'Not visually verified — Mitochondrial COI DNA barcoding required for molecular species confirmation.',
      evolutionaryHistory:
        'Reference data — Hexapod / Insecta lineage exhibiting specialized mouthparts and appendage diversification.',
      developmentalTraits:
        'Reference data — Post-embryonic molting (ecdysis) via hemimetabolous or holometabolous metamorphosis.',
      reproductionAndInterbreeding:
        'Reference data — Sexual reproduction (occasionally parthenogenetic in select taxa) with species-specific pheromone/visual cues.',
      ecologyAndPhysiology:
        'Reference data — Ectothermic consumer functioning as pollinator, decomposer, herbivore, or predator in local habitats.',
    };
  }

  return {
    morphologyAndAnatomy:
      descriptionSnippet ||
      'Observed external vertebrate body plan, plumage/coat, or posture captured in photo; internal skeletal traits not visually verified.',
    cellAndTissueOrganization:
      'Reference data — Eukaryotic animal tissues lacking cell walls, organized into specialized organ and sensory systems.',
    geneticsAndMolecular:
      'Not visually verified — Mitochondrial COI / Cytb DNA barcoding required for molecular confirmation.',
    evolutionaryHistory:
      'Reference data — Metazoan vertebrate lineage shaped by adaptive radiation in terrestrial or urban-edge ecosystems.',
    developmentalTraits:
      'Reference data — Embryonic cleavage and post-embryonic juvenile-to-adult maturation characteristic of this taxon.',
    reproductionAndInterbreeding:
      'Reference data — Sexual reproduction with species-specific courtship and seasonal breeding cycles.',
    ecologyAndPhysiology:
      'Reference data — Endothermic heterotroph participating in urban park trophic webs and seed/nutrient dispersal.',
  };
}

function getPlantNetKey(): string {
  return process.env.EXPO_PUBLIC_PLANTNET_API_KEY?.trim() ?? '';
}

function getInsectIdKey(): string {
  return process.env.EXPO_PUBLIC_INSECTID_API_KEY?.trim() ?? '';
}

function getBioClipUrl(): string {
  return process.env.EXPO_PUBLIC_BIOCLIP_URL?.trim() ?? '';
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

class NetworkOrTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkOrTimeoutError';
  }
}

interface MultipartHttpResult {
  ok: boolean;
  status: number;
  text: string;
}

function isNetworkOrTimeoutError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  if (err.name === 'AbortError' || err.name === 'NetworkOrTimeoutError') {
    return true;
  }
  const msg = err.message.toLowerCase();
  return (
    msg.includes('network request failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('network error')
  );
}

async function appendImageToFormData(
  formData: FormData,
  fieldName: string,
  uri: string
): Promise<void> {
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    formData.append(fieldName, blob, 'photo.jpg');
  } else {
    formData.append(fieldName, {
      uri,
      name: 'photo.jpg',
      type: 'image/jpeg',
    } as any);
  }
}

async function postMultipartFormData(
  url: string,
  formData: FormData,
  timeoutMs: number
): Promise<MultipartHttpResult> {
  if (Platform.OS === 'web') {
    const response = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        body: formData,
      },
      timeoutMs
    );
    const text = await response.text().catch(() => '');
    return {
      ok: response.ok,
      status: response.status,
      text,
    };
  }

  // On native, use React Native's XMLHttpRequest so { uri, name, type } FormData parts
  // stream natively without triggering Expo fetch's Unsupported FormDataPart error.
  return new Promise<MultipartHttpResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.timeout = timeoutMs;

    xhr.onload = () => {
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        text: typeof xhr.responseText === 'string' ? xhr.responseText : '',
      });
    };

    xhr.onerror = () => {
      reject(new NetworkOrTimeoutError('Network request failed'));
    };

    xhr.ontimeout = () => {
      const timeoutErr = new Error('Request timed out');
      timeoutErr.name = 'AbortError';
      reject(timeoutErr);
    };

    try {
      xhr.send(formData);
    } catch (err) {
      reject(err);
    }
  });
}

async function imageUriToBase64(imageUri: string): Promise<string> {
  const response = await fetch(imageUri);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      const base64 = commaIndex >= 0 ? result.slice(commaIndex + 1) : result;
      if (!base64) {
        reject(new Error('Failed to encode captured image to base64.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => {
      reject(new Error('Unable to read captured image file for encoding.'));
    };
    reader.readAsDataURL(blob);
  });
}

async function classifyWithPlantNet(
  imageUri: string
): Promise<AutoClassifyOutcome> {
  const apiKey = getPlantNetKey();
  if (!apiKey) {
    return {
      status: 'error',
      message:
        'Pl@ntNet API key is missing. Add EXPO_PUBLIC_PLANTNET_API_KEY in .env.',
    };
  }

  const formData = new FormData();
  try {
    await appendImageToFormData(formData, 'images', imageUri);
  } catch (err) {
    console.log('[Pl@ntNet] FormData preparation error:', err);
    return {
      status: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Failed to prepare photo for Pl@ntNet.',
    };
  }
  formData.append('organs', 'auto');

  const url = `${PLANTNET_ENDPOINT}?api-key=${encodeURIComponent(apiKey)}&lang=en&nb-results=3`;

  let response: MultipartHttpResult;
  try {
    response = await postMultipartFormData(url, formData, REQUEST_TIMEOUT_MS);
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    console.log('[Pl@ntNet] Request error:', err);
    return {
      status: 'error',
      message: isAbort
        ? 'Pl@ntNet request timed out. Check your connection and retry.'
        : isNetworkOrTimeoutError(err)
          ? 'Could not reach Pl@ntNet API. Check your internet connection and retry.'
          : err instanceof Error
            ? `Pl@ntNet error: ${err.message}`
            : 'Pl@ntNet request failed.',
    };
  }

  if (response.status === 404) {
    console.log('[Pl@ntNet] HTTP status: 404 | top label: none | top score: 0');
    return {
      status: 'no_match',
      message: LOW_CONFIDENCE_MESSAGE,
      reason: 'plantnet_not_found',
    };
  }

  if (!response.ok) {
    const detail = response.text;
    console.log('[Pl@ntNet] HTTP status:', response.status, '| error:', detail);
    return {
      status: 'error',
      message: `Pl@ntNet identification failed (HTTP ${response.status})${detail ? `: ${detail.slice(0, 120)}` : '.'}`,
    };
  }

  let json: PlantNetResponse;
  try {
    json = JSON.parse(response.text) as PlantNetResponse;
  } catch (err) {
    console.log('[Pl@ntNet] Invalid JSON response:', response.text);
    return {
      status: 'error',
      message:
        err instanceof Error
          ? `Invalid JSON from Pl@ntNet: ${err.message}`
          : 'Invalid JSON from Pl@ntNet.',
    };
  }
  const top = json.results?.[0];
  const topScore = normalizeScore(top?.score);

  console.log(
    '[Pl@ntNet] HTTP status:',
    response.status,
    '| top label:',
    top?.species?.scientificNameWithoutAuthor ?? 'none',
    '| top score:',
    topScore
  );

  if (!top || !top.species || topScore < FINAL_MIN_CONFIDENCE) {
    return {
      status: 'no_match',
      message: LOW_CONFIDENCE_MESSAGE,
      reason: 'plantnet_low_confidence',
    };
  }

  const binomialName =
    top.species.scientificNameWithoutAuthor ||
    top.species.scientificName ||
    'Unknown plant';
  const commonName =
    top.species.commonNames?.[0] || json.bestMatch || binomialName;
  const confidence = Math.max(1, Math.min(99, Math.round(topScore * 100)));
  const genusName =
    top.species.genus?.scientificNameWithoutAuthor ||
    binomialName.split(/\s+/)[0] ||
    'Unknown';
  const familyName = top.species.family?.scientificNameWithoutAuthor;

  const taxonomy = buildFallbackTaxonomy(
    binomialName,
    'Plant',
    familyName,
    genusName
  );
  if (
    top.species.scientificName &&
    top.species.scientificName !== binomialName
  ) {
    taxonomy.subRanks = `Published name with authority: ${top.species.scientificName}`;
  }

  const alternateNames =
    top.species.commonNames && top.species.commonNames.length > 1
      ? top.species.commonNames.slice(1, 3).map((n) => `Common alias: ${n}`)
      : undefined;

  return {
    status: 'matched',
    commonName,
    binomialName,
    category: 'Plant',
    confidence,
    source: 'Pl@ntNet (Live)',
    taxonomy,
    nomenclature: buildFallbackNomenclature('Plant', alternateNames),
    biologicalFeatures: buildFallbackBiologicalFeatures('Plant'),
    notes: familyName
      ? `Family ${familyName} • Identified via Pl@ntNet (Live)`
      : 'Identified via Pl@ntNet (Live)',
  };
}

async function classifyWithInsectId(
  imageUri: string,
  base64Data?: string | null
): Promise<AutoClassifyOutcome> {
  const apiKey = getInsectIdKey();
  if (!apiKey) {
    return {
      status: 'error',
      message:
        'Insect.id API key is missing. Add EXPO_PUBLIC_INSECTID_API_KEY in .env.',
    };
  }

  let rawBase64: string;
  try {
    rawBase64 = base64Data?.trim()
      ? base64Data.replace(/^data:[^;]+;base64,/, '')
      : await imageUriToBase64(imageUri);
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Failed to prepare image for Insect.id.',
    };
  }

  let response: Response;
  try {
    response = await fetchWithTimeout(INSECTID_ENDPOINT, {
      method: 'POST',
      headers: {
        'Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        images: [rawBase64],
      }),
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    console.log('[Insect.id] Network/Timeout error:', err);
    return {
      status: 'error',
      message: isAbort
        ? 'Insect.id request timed out. Check your connection and retry.'
        : 'Could not reach Insect.id (Kindwise) API. Check your internet connection and retry.',
    };
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.log('[Insect.id] HTTP status:', response.status, '| error:', detail);
    return {
      status: 'error',
      message: `Insect.id identification failed (HTTP ${response.status})${detail ? `: ${detail.slice(0, 120)}` : '.'}`,
    };
  }

  const json = (await response.json()) as InsectIdResponse;
  const suggestions =
    json.result?.classification?.suggestions ?? json.suggestions ?? [];
  const top = suggestions[0];
  const topScore = normalizeScore(top?.probability);

  console.log(
    '[Insect.id] HTTP status:',
    response.status,
    '| top label:',
    top?.name ?? 'none',
    '| top score:',
    topScore
  );

  if (
    (json.result?.is_insect?.binary === false && !top) ||
    !top ||
    !top.name ||
    topScore < FINAL_MIN_CONFIDENCE
  ) {
    return {
      status: 'no_match',
      message: LOW_CONFIDENCE_MESSAGE,
      reason: 'insectid_low_confidence',
    };
  }

  const binomialName = top.name;
  const commonName = top.details?.common_names?.[0] || binomialName;
  const confidence = Math.max(1, Math.min(99, Math.round(topScore * 100)));

  const apiTax = top.details?.taxonomy;
  const inferredGenus =
    apiTax?.genus || binomialName.split(/\s+/)[0] || 'Unknown';

  const taxonomy: TaxonomicRanks = {
    domain: 'Eukarya',
    kingdom: apiTax?.kingdom || 'Animalia',
    phylumOrDivision: apiTax?.phylum || 'Arthropoda (Reference data)',
    class: apiTax?.class || 'Insecta (Reference data)',
    order: apiTax?.order || 'Reference data',
    family: apiTax?.family || 'Reference data',
    genus: inferredGenus,
    species: binomialName,
    subRanks: 'Not visually verified from photo',
  };

  const descriptionText =
    typeof top.details?.description === 'string'
      ? top.details.description
      : top.details?.description?.value;

  const trimmedDescription = descriptionText
    ? descriptionText.trim().slice(0, 260) +
      (descriptionText.trim().length > 260 ? '…' : '')
    : undefined;

  const synonyms =
    top.details?.synonyms && top.details.synonyms.length > 0
      ? top.details.synonyms.slice(0, 3)
      : top.details?.common_names && top.details.common_names.length > 1
        ? top.details.common_names.slice(1, 3).map((n) => `Common alias: ${n}`)
        : undefined;

  return {
    status: 'matched',
    commonName,
    binomialName,
    category: 'Insect',
    confidence,
    source: 'Insect.id (Live)',
    taxonomy,
    nomenclature: buildFallbackNomenclature(
      'Insect',
      synonyms,
      top.details?.url
        ? `Not visually verified — reference entry: ${top.details.url}`
        : undefined
    ),
    biologicalFeatures: buildFallbackBiologicalFeatures(
      'Insect',
      trimmedDescription
    ),
    notes: apiTax?.order
      ? `Order ${apiTax.order}${apiTax.family ? ` • Family ${apiTax.family}` : ''} • Identified via Insect.id (Live)`
      : 'Identified via Insect.id (Live)',
  };
}

const BIRD_KEYWORDS = [
  'bird',
  'robin',
  'sparrow',
  'hawk',
  'pigeon',
  'dove',
  'eagle',
  'owl',
  'crow',
  'raven',
  'jay',
  'finch',
  'duck',
  'goose',
  'heron',
  'gull',
  'kingfisher',
  'warbler',
  'woodpecker',
  'thrush',
  'myna',
  'kite',
  'egret',
  'parrot',
  'parakeet',
  'peacock',
  'koel',
  'bulbul',
  'sunbird',
  'aves',
  'turdus',
  'buteo',
  'columba',
];

function parseBioClipLabel(rawLabel: string): {
  commonName: string;
  binomialName: string;
  inferredCategory: SpeciesCategory;
  taxonomyOverride?: TaxonomicRanks;
} {
  const cleaned = rawLabel.replace(/_/g, ' ').trim();
  const lookupKey = cleaned.toLowerCase();
  const known = KNOWN_ANIMAL_BIRD_TAXONOMY[lookupKey];

  if (known) {
    const genus = known.scientificName.split(/\s+/)[0] || 'Unknown';
    return {
      commonName: known.commonName,
      binomialName: known.scientificName,
      inferredCategory: known.category,
      taxonomyOverride: {
        domain: 'Eukarya',
        kingdom: 'Animalia',
        phylumOrDivision: 'Chordata',
        class: known.className,
        order: known.order,
        family: known.family,
        genus,
        species: known.scientificName,
        subRanks: 'Not visually verified from photo',
      },
    };
  }

  const parenMatch = cleaned.match(/^(.+?)\s*\(([^)]+)\)\s*$/);

  let commonName = cleaned || 'Unknown Animal';
  let binomialName = cleaned || 'Animalia sp.';

  if (parenMatch) {
    commonName = parenMatch[1].trim();
    binomialName = parenMatch[2].trim();
  } else {
    const words = cleaned.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      const looksBinomial =
        /^[A-Z][a-z-]+$/.test(words[0]) && /^[a-z-]+$/.test(words[1]);
      if (looksBinomial && words.length === 2) {
        binomialName = `${words[0]} ${words[1]}`;
        commonName = binomialName;
      } else if (words.length >= 6) {
        const tailTwo = `${words[words.length - 2]} ${words[words.length - 1]}`;
        binomialName = tailTwo;
        commonName = tailTwo;
      } else {
        commonName = cleaned
          .split(' ')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        binomialName = `${commonName} (Unresolved binomial)`;
      }
    } else if (words.length === 1) {
      commonName = words[0].charAt(0).toUpperCase() + words[0].slice(1);
      binomialName = `${commonName} (Unresolved binomial)`;
    }
  }

  const lower = cleaned.toLowerCase();
  const isBird = BIRD_KEYWORDS.some((kw) => lower.includes(kw));

  return {
    commonName,
    binomialName,
    inferredCategory: isBird ? 'Bird' : 'Animal',
  };
}

async function postBioClipRequest(
  imageUri: string,
  stageLabel: 'Triage' | 'Animal/Bird' | 'Bird' | 'Animal',
  labels: readonly string[],
  timeoutMs = BIOCLIP_TIMEOUT_MS
): Promise<BioClipResponse> {
  const endpoint = getBioClipUrl();
  if (!endpoint) {
    throw new Error(
      'BioCLIP endpoint URL is missing. Add EXPO_PUBLIC_BIOCLIP_URL in .env.'
    );
  }

  const formData = new FormData();
  await appendImageToFormData(formData, 'file', imageUri);
  formData.append('labels', JSON.stringify(labels));

  let response: MultipartHttpResult;
  try {
    // Do NOT manually set Content-Type so the runtime appends the multipart boundary automatically.
    response = await postMultipartFormData(endpoint, formData, timeoutMs);
  } catch (err) {
    console.log(`[BioCLIP ${stageLabel}] Request error:`, err);
    if (isNetworkOrTimeoutError(err)) {
      throw new Error(BIOCLIP_OFFLINE_ERROR);
    }
    throw err instanceof Error
      ? err
      : new Error(`BioCLIP ${stageLabel} request failed.`);
  }

  if (!response.ok) {
    const detail = response.text;
    console.log(
      `[BioCLIP ${stageLabel}] HTTP status:`,
      response.status,
      '| error:',
      detail
    );
    throw new Error(
      `BioCLIP server error (HTTP ${response.status})${detail ? `: ${detail.slice(0, 140)}` : '.'}`
    );
  }

  let json: BioClipResponse;
  try {
    json = JSON.parse(response.text) as BioClipResponse;
  } catch (err) {
    console.log(`[BioCLIP ${stageLabel}] Invalid JSON response:`, response.text);
    throw new Error(
      err instanceof Error
        ? `Invalid JSON from BioCLIP server: ${err.message}`
        : 'Invalid JSON from BioCLIP server.'
    );
  }

  const top = json.predictions?.[0];
  const topScore = normalizeScore(top?.score);

  console.log(
    `[BioCLIP ${stageLabel}] HTTP status:`,
    response.status,
    '| top label:',
    top?.label ?? 'none',
    '| top score:',
    topScore
  );

  return json;
}

async function classifyWithBioClip(
  imageUri: string,
  mode: 'Bird' | 'Animal' | 'Animal/Bird' = 'Animal/Bird'
): Promise<AutoClassifyOutcome> {
  const labelsForMode =
    mode === 'Bird'
      ? BIRD_LABELS
      : mode === 'Animal'
        ? ANIMAL_LABELS
        : ANIMAL_BIRD_LABELS;

  let json: BioClipResponse;
  try {
    json = await postBioClipRequest(
      imageUri,
      mode,
      labelsForMode,
      BIOCLIP_TIMEOUT_MS
    );
  } catch (err) {
    return {
      status: 'error',
      message: err instanceof Error ? err.message : BIOCLIP_OFFLINE_ERROR,
    };
  }

  const top = json.predictions?.[0];
  const topScore = normalizeScore(top?.score);

  if (!top || !top.label || topScore < FINAL_MIN_CONFIDENCE) {
    return {
      status: 'no_match',
      message: LOW_CONFIDENCE_MESSAGE,
      reason: 'bioclip_low_confidence',
    };
  }

  const confidence = Math.max(1, Math.min(99, Math.round(topScore * 100)));
  const parsed = parseBioClipLabel(top.label);
  const taxonomy =
    parsed.taxonomyOverride ??
    buildFallbackTaxonomy(parsed.binomialName, parsed.inferredCategory);

  const runnerUpNotes =
    json.predictions && json.predictions.length > 1
      ? json.predictions
          .slice(1, 3)
          .map((p) => {
            const pct = Math.round(normalizeScore(p.score) * 100);
            return `${p.label} (${pct}%)`;
          })
          .join(', ')
      : undefined;

  return {
    status: 'matched',
    commonName: parsed.commonName,
    binomialName: parsed.binomialName,
    category: parsed.inferredCategory,
    confidence,
    source: 'BioCLIP (Local)',
    taxonomy,
    nomenclature: buildFallbackNomenclature(parsed.inferredCategory),
    biologicalFeatures: buildFallbackBiologicalFeatures(parsed.inferredCategory),
    notes: runnerUpNotes
      ? `BioCLIP (Local) • Other candidates: ${runnerUpNotes}`
      : 'Identified via local BioCLIP FastAPI server',
  };
}

type TriageRoute = 'plant' | 'insect' | 'animal' | 'non_species';

function mapTriageLabelToRoute(label: string): TriageRoute {
  const lower = label.toLowerCase().trim();
  if (
    lower === NON_SPECIES_TRIAGE_LABEL ||
    lower.includes('other object') ||
    lower.includes('background') ||
    lower.includes('person') ||
    lower.includes('screen')
  ) {
    return 'non_species';
  }
  if (lower.includes('plant') || lower.includes('flower')) return 'plant';
  if (lower.includes('insect') || lower.includes('bug')) return 'insect';
  return 'animal';
}

export async function autoClassifyWithOutcome(
  imageUri: string,
  base64Data?: string | null
): Promise<AutoClassifyOutcome> {
  // Stage 1: BioCLIP triage — return clear error if BioCLIP is offline/unreachable (no silent fallback)
  let triageJson: BioClipResponse;
  try {
    triageJson = await postBioClipRequest(
      imageUri,
      'Triage',
      TRIAGE_LABELS,
      BIOCLIP_TIMEOUT_MS
    );
  } catch (err) {
    return {
      status: 'error',
      message: err instanceof Error ? err.message : BIOCLIP_OFFLINE_ERROR,
    };
  }

  const topTriage = triageJson.predictions?.[0];
  const triageScore = normalizeScore(topTriage?.score);

  if (!topTriage || !topTriage.label || triageScore < TRIAGE_MIN_CONFIDENCE) {
    return {
      status: 'no_match',
      message: NO_SPECIES_DETECTED_MESSAGE,
      reason: 'triage_low_confidence',
    };
  }

  const route = mapTriageLabelToRoute(topTriage.label);

  if (route === 'non_species') {
    return {
      status: 'no_match',
      message: NO_SPECIES_DETECTED_MESSAGE,
      reason: 'triage_non_species',
    };
  }

  // Stage 2: Strict routing by triage result
  if (route === 'plant') {
    return classifyWithPlantNet(imageUri);
  }
  if (route === 'insect') {
    return classifyWithInsectId(imageUri, base64Data);
  }
  return classifyWithBioClip(imageUri);
}

/**
 * Legacy-compatible wrapper used by HomeScreen.tsx (so HomeScreen remains untouched).
 * Throws an Error on 'no_match' or 'error' so HomeScreen's catch block handles it cleanly.
 */
export async function autoClassifySpecimen(
  imageUri: string,
  base64Data?: string | null
): Promise<ClassificationResult> {
  const outcome = await autoClassifyWithOutcome(imageUri, base64Data);
  if (outcome.status !== 'matched') {
    throw new Error(outcome.message);
  }
  return outcome;
}

export async function classifySpeciesImage(
  imageUri: string,
  targetCategory: CaptureCategoryInput,
  base64Data?: string | null
): Promise<AutoClassifyOutcome> {
  switch (targetCategory) {
    case 'plant':
      return classifyWithPlantNet(imageUri);
    case 'insect':
      return classifyWithInsectId(imageUri, base64Data);
    case 'bird':
      return classifyWithBioClip(imageUri, 'Bird');
    case 'animal':
      return classifyWithBioClip(imageUri, 'Animal');
  }
}
