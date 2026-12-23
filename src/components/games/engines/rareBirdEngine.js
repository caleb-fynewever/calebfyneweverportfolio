import { randomFor, shuffle } from '../dailyPuzzles';

// The first spelling is used for scoring, including when an alias is entered.
const flocks = [
  ['a Western zodiac sign', 'Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces'],
  ['an animal of the Chinese zodiac', 'Rat/Mouse|Ox/Cow|Tiger|Rabbit/Hare|Dragon|Snake|Horse|Goat/Sheep/Ram|Monkey|Rooster/Chicken|Dog|Pig/Boar'],
  ['a planet or one of the five classic dwarf planets', 'Mercury|Venus|Earth|Mars|Jupiter|Saturn|Uranus|Neptune|Pluto|Ceres|Haumea|Makemake|Eris'],
  ['a NATO spelling alphabet word', 'Alfa/Alpha|Bravo|Charlie|Delta|Echo|Foxtrot|Golf|Hotel|India|Juliett/Juliet|Kilo|Lima|Mike|November|Oscar|Papa|Quebec|Romeo|Sierra|Tango|Uniform|Victor|Whiskey/Whisky|X-ray|Yankee|Zulu'],
  ['a Greek letter', 'Alpha|Beta|Gamma|Delta|Epsilon|Zeta|Eta|Theta|Iota|Kappa|Lambda|Mu|Nu|Xi|Omicron|Pi|Rho|Sigma|Tau|Upsilon|Phi|Chi|Psi|Omega'],
  ['a month of the year', 'January|February|March|April|May|June|July|August|September|October|November|December'],
  ['a rank in a standard deck of cards', 'Ace/A|Two/2|Three/3|Four/4|Five/5|Six/6|Seven/7|Eight/8|Nine/9|Ten/10|Jack/J|Queen/Q|King/K'],
  ['a country in South America', 'Argentina|Bolivia|Brazil|Chile|Colombia|Ecuador|Guyana|Paraguay|Peru|Suriname|Uruguay|Venezuela'],
  ['a Canadian province or territory', 'Alberta|British Columbia/BC|Manitoba|New Brunswick|Newfoundland and Labrador/Newfoundland|Nova Scotia|Ontario|Prince Edward Island/PEI|Quebec|Saskatchewan|Northwest Territories|Nunavut|Yukon/Yukon Territory'],
  ['a country in the European Union', 'Austria|Belgium|Bulgaria|Croatia|Cyprus|Czechia/Czech Republic|Denmark|Estonia|Finland|France|Germany|Greece|Hungary|Ireland|Italy|Latvia|Lithuania|Luxembourg|Malta|Netherlands/The Netherlands|Poland|Portugal|Romania|Slovakia|Slovenia|Spain|Sweden'],
  ['an original US colony', 'Connecticut|Delaware|Georgia|Maryland|Massachusetts|New Hampshire|New Jersey|New York|North Carolina|Pennsylvania|Rhode Island|South Carolina|Virginia'],
  ['a team nickname in the NBA', 'Hawks|Celtics|Nets|Hornets|Bulls|Cavaliers/Cavs|Mavericks/Mavs|Nuggets|Pistons|Warriors|Rockets|Pacers|Clippers|Lakers|Grizzlies|Heat|Bucks|Timberwolves/Wolves|Pelicans|Knicks|Thunder|Magic|76ers/Sixers|Suns|Trail Blazers/Blazers|Kings|Spurs|Raptors|Jazz|Wizards'],
  ['a team nickname in Major League Baseball', 'Diamondbacks/Dbacks|Braves|Orioles|Red Sox|Cubs|White Sox|Reds|Guardians|Rockies|Tigers|Astros|Royals|Angels|Dodgers|Marlins|Brewers|Twins|Mets|Yankees|Athletics/As|Phillies|Pirates|Padres|Giants|Mariners|Cardinals|Rays|Rangers|Blue Jays|Nationals'],
  ['a standard chess piece', 'King|Queen|Rook/Castle|Bishop|Knight|Pawn'],
  ['a number from one to twenty in words', 'One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen|Fourteen|Fifteen|Sixteen|Seventeen|Eighteen|Nineteen|Twenty'],
  ['a day of the week', 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday'],
  ['one of the seven continents', 'Africa|Antarctica|Asia|Australia/Oceania|Europe|North America|South America'],
  ['a Summer Olympics host city from 1980 to 2024', 'Moscow|Los Angeles/LA|Seoul|Barcelona|Atlanta|Sydney|Athens|Beijing|London|Rio de Janeiro/Rio|Tokyo|Paris'],
  ['a country in Central America', 'Belize|Costa Rica|El Salvador|Guatemala|Honduras|Nicaragua|Panama'],
  ['a Great Lake of North America', 'Superior/Lake Superior|Michigan/Lake Michigan|Huron/Lake Huron|Erie/Lake Erie|Ontario/Lake Ontario'],
];

const clean = text => text.normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '');

export function birdRounds(day) {
  const rng = randomFor(Math.imul(day, 1640531535));
  return shuffle(flocks, rng).slice(0, 5).map(([prompt, list]) => {
    const answers = list.split('|').map(entry => {
      const [name, ...aliases] = entry.split('/');
      const letters = [...new Set(clean(name).replace(/[^A-Z]/g, ''))];
      return { name, letters, accepted: [name, ...aliases].map(clean) };
    });
    // Skip letters common to every answer. Each bonus can actually be earned.
    const choices = [...new Set(answers.flatMap(a => a.letters))]
      .filter(letter => answers.some(a => !a.letters.includes(letter)));
    const bonus = shuffle(choices, rng).slice(0, 3);
    for (const answer of answers) {
      answer.points = answer.letters.reduce((sum, letter) =>
        sum + ('JQXZ'.includes(letter) ? 10 : 3) + (bonus.includes(letter) ? 15 : 0), 0);
    }
    return { prompt, bonus, answers, best: answers.reduce((a, b) => a.points >= b.points ? a : b) };
  });
}

export function findBird(round, input) {
  return round.answers.find(answer => answer.accepted.includes(clean(input)));
}
