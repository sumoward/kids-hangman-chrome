// Word lists for Kids Hangman. Each entry is [WORD, hint].

// Word lists for Kids Hangman. Each entry is [WORD, hint].
// easy   = short, phonetic words for Senior Infants (about age 5-6)
// harder = longer words for 1st Class and up (about age 6-8)
// Words are uppercase A-Z only, no spaces or hyphens.

var subjects = [
    {
        id: "animals",
        label: "Animals",
        icon: "🦁",
        easy: [
            ["CAT", "It says miaow"],
            ["DOG", "It barks and wags its tail"],
            ["PIG", "A pink farm animal"],
            ["HEN", "It lays eggs"],
            ["COW", "It gives us milk"],
            ["FISH", "It swims in water"],
            ["BIRD", "It has wings and feathers"],
            ["FROG", "It hops and says ribbit"],
            ["BEAR", "A big furry animal that sleeps all winter"],
            ["LION", "The king of the jungle"],
            ["DUCK", "It quacks and swims on a pond"],
            ["GOAT", "It has horns and eats almost anything"]
        ],
        harder: [
            ["ELEPHANT", "The biggest land animal, with a trunk"],
            ["GIRAFFE", "It has a very long neck"],
            ["PENGUIN", "A bird that swims but cannot fly"],
            ["RABBIT", "It hops and loves carrots"],
            ["MONKEY", "It swings through the trees"],
            ["TURTLE", "It carries its house on its back"],
            ["DOLPHIN", "A clever animal that swims in the sea"],
            ["CHICKEN", "It lays eggs and clucks"],
            ["HORSE", "You can ride on its back"],
            ["SPIDER", "It has eight legs and spins webs"],
            ["KANGAROO", "It hops and carries its baby in a pouch"],
            ["OCTOPUS", "It has eight arms and lives in the sea"]
        ]
    },
    {
        id: "dinosaurs",
        label: "Dinosaurs",
        icon: "🦕",
        easy: [
            ["EGG", "A baby dinosaur hatches from this"],
            ["BONE", "What is left of a dinosaur underground"],
            ["TAIL", "It wags behind the dinosaur"],
            ["ROAR", "The loud noise a dinosaur makes"],
            ["CLAW", "A sharp nail on a dinosaur foot"],
            ["NEST", "Where a dinosaur lays its eggs"],
            ["ROCK", "A hard stone"],
            ["TREE", "A tall plant dinosaurs ate leaves from"],
            ["JAW", "The part of the mouth that bites"],
            ["HORN", "A pointy spike on its head"]
        ],
        harder: [
            ["TREX", "The king of the dinosaurs, with tiny arms"],
            ["TRICERATOPS", "It has three horns and a big frill"],
            ["STEGOSAURUS", "It has plates all along its back"],
            ["VELOCIRAPTOR", "A small, fast dinosaur with sharp claws"],
            ["BRACHIOSAURUS", "A giant with a very long neck"],
            ["FOSSIL", "Old bones turned to stone"],
            ["VOLCANO", "A mountain that can erupt"],
            ["JURASSIC", "The time when dinosaurs ruled the Earth"],
            ["PTERODACTYL", "A flying reptile with big wings"],
            ["ANKYLOSAURUS", "It has armour and a club tail"]
        ]
    },
    {
        id: "space",
        label: "Space",
        icon: "🚀",
        easy: [
            ["SUN", "It shines in the sky in the daytime"],
            ["MOON", "It shines in the sky at night"],
            ["STAR", "A twinkly light in the night sky"],
            ["MARS", "The red planet"],
            ["SKY", "It is above our heads"],
            ["ROCKET", "It blasts off into space"],
            ["EARTH", "The planet we live on"],
            ["COMET", "A space rock with a glowing tail"],
            ["ALIEN", "A visitor from another planet"],
            ["ORBIT", "The path a planet takes around the sun"]
        ],
        harder: [
            ["PLANET", "Earth and Mars are each one of these"],
            ["ASTRONAUT", "A person who travels into space"],
            ["TELESCOPE", "You look through it to see far away stars"],
            ["GALAXY", "A huge group of stars"],
            ["SATURN", "The planet with big rings"],
            ["JUPITER", "The biggest planet of all"],
            ["METEOR", "A shooting star"],
            ["ECLIPSE", "When the moon covers the sun"],
            ["GRAVITY", "The force that pulls us down to Earth"],
            ["UNIVERSE", "Everything that exists, all of space"]
        ]
    },
    {
        id: "food",
        label: "Food",
        icon: "🍎",
        easy: [
            ["EGG", "You can boil it or fry it"],
            ["MILK", "A white drink from a cow"],
            ["CAKE", "A sweet treat for birthdays"],
            ["APPLE", "A crunchy red or green fruit"],
            ["BREAD", "You make sandwiches with it"],
            ["PEAR", "A green fruit shaped like a bell"],
            ["SOUP", "A warm food you eat with a spoon"],
            ["RICE", "Small white grains"],
            ["FISH", "It swims, and we eat it with chips"],
            ["JAM", "Sweet and fruity, spread on toast"]
        ],
        harder: [
            ["BANANA", "A long yellow fruit monkeys love"],
            ["CARROT", "An orange vegetable rabbits love"],
            ["CHEESE", "Mice love it, and it goes on pizza"],
            ["POTATO", "Chips and mash are made from it"],
            ["ORANGE", "A round juicy fruit, the same name as its colour"],
            ["PANCAKE", "Flat and round, lovely with lemon and sugar"],
            ["SANDWICH", "Two slices of bread with filling inside"],
            ["STRAWBERRY", "A red berry with seeds on the outside"],
            ["CHOCOLATE", "A sweet brown treat"],
            ["BROCCOLI", "A green vegetable that looks like a tiny tree"]
        ]
    },
    {
        id: "sports",
        label: "Sports",
        icon: "⚽",
        easy: [
            ["BALL", "You kick it or throw it"],
            ["RUN", "Moving fast on your feet"],
            ["SWIM", "Moving through water"],
            ["GOAL", "You score one in football"],
            ["TEAM", "Players who play together"],
            ["RACE", "Who can get there first?"],
            ["JUMP", "Both feet leave the ground"],
            ["KICK", "What you do to a football"],
            ["BIKE", "It has two wheels and pedals"],
            ["WIN", "Coming first!"]
        ],
        harder: [
            ["FOOTBALL", "You kick a ball and score goals"],
            ["HURLING", "An Irish game with a stick and a sliotar"],
            ["TENNIS", "You hit a ball over a net with a racket"],
            ["SWIMMING", "Racing through the water"],
            ["CYCLING", "Riding a bicycle fast"],
            ["GYMNASTICS", "Flips, jumps and balancing"],
            ["BASKETBALL", "You throw the ball through a hoop"],
            ["ATHLETICS", "Running, jumping and throwing events"],
            ["SKATING", "Gliding on ice or wheels"],
            ["BOXING", "Two people with big gloves in a ring"]
        ]
    },
    {
        id: "colours",
        label: "Colours & Shapes",
        icon: "🎨",
        easy: [
            ["RED", "The colour of a post box"],
            ["BLUE", "The colour of the sky"],
            ["PINK", "A pale red colour"],
            ["STAR", "A shape with five points"],
            ["CIRCLE", "A round shape, like a wheel"],
            ["SQUARE", "A shape with four equal sides"],
            ["GREEN", "The colour of grass"],
            ["BLACK", "The darkest colour"],
            ["WHITE", "The colour of snow"],
            ["HEART", "A shape that means love"]
        ],
        harder: [
            ["YELLOW", "The colour of the sun and bananas"],
            ["PURPLE", "Red and blue mixed together"],
            ["ORANGE", "Red and yellow mixed together"],
            ["TRIANGLE", "A shape with three sides"],
            ["RECTANGLE", "A shape like a long square"],
            ["DIAMOND", "A shape like a tilted square, and a shiny jewel"],
            ["RAINBOW", "All the colours in an arc after rain"],
            ["SILVER", "A shiny grey colour"],
            ["GOLDEN", "A shiny yellow colour"],
            ["OVAL", "A shape like a stretched circle, like an egg"]
        ]
    }
]

function subjectById(id) {
    for (var i = 0; i < subjects.length; i++) {
        if (subjects[i].id === id) return subjects[i]
    }
    return subjects[0]
}

function wordsFor(subjectId, level) {
    var subject = subjectById(subjectId)
    return level === "harder" ? subject.harder : subject.easy
}

if (typeof module !== "undefined") module.exports = { subjects, subjectById, wordsFor };
