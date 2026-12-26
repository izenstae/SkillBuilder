/* The front page's collection: 366 lines, one for each day of a leap year, so none comes twice in a year.
   Every line was looked up in the work it names (Project Gutenberg's text, or the article or speech for the hockey lines),
   not copied from a quotes site; do the same before adding one. Nearly all are in the public domain. A first letter or a
   last full stop may differ from the page where the line sits inside a longer sentence.
   Written by source: a line starting with "@" names who said it and where, and the lines under it are theirs. lfQuote in
   life.js deals them out so that one author's lines are days apart; test/sb_life.test.js checks the count and the spread. */
var LIFE_QUOTES = (function (text) {
  var by = "", out = [];
  text.split("\n").forEach(function (l) { l = l.trim(); if (l.charAt(0) === "@") by = l.slice(1).trim(); else if (l) out.push([l, by]); });
  return out;
})(`
@ Wayne Gretzky, Philadelphia Inquirer, 1983
100 percent of the shots you don't take don't go in the net.
@ Martin St. Louis, Hockey Hall of Fame speech, 2018
When it seems like all the doors are closing, look for a window and find a way in.
The reason that some people don't reach their full potential is because they quit too soon.
Be a good teammate both on the ice and in life.
@ Hayley Wickenheiser, Hockey Hall of Fame speech, 2019
I wanted to play the game so bad I didn't care what I had to endure.
@ Jerry York, Hockey Hall of Fame speech, 2019
We aren't coaching pucks, we're coaching people.
@ Henrik Lundqvist, Letter to My Younger Self
Just make sure you get back up.
@ Bobby Orr, The Hockey News, 2013
Everybody's in a hurry and we have to remember it's a marathon, not a sprint.
@ Phil Esposito, quoted by NHL.com
Scoring is easy. You stand in the slot. Take your beating. And then shoot the puck in the net.
@ Gordie Howe, still playing at 51, quoted by NHL.com
It's not a job anymore. It's a way of life.
@ Christy Mathewson, Pitching in a Pinch
It is in the pinch that the pitcher shows whether or not he is a Big Leaguer.
A man should always hold something in reserve, a surprise to spring when things get tight.
A pitcher must remember that there are eight other men in the game.
@ Bill Tilden, The Art of Lawn Tennis
Tennis is played primarily with the mind.
The most perfect racquet technique in the world will not suffice if the directing mind is wandering.
Practise seriously. Do not fool on the court, as it is the worst enemy to progress.
Tennis players are the product of hard work. Very few are born geniuses at the game.
Learn your shots in practice, but use them in matches.
Practice is played with the racquet, matches are won by the mind.
The first and most important point in match play is to know how to lose.
Lose cheerfully, generously, and like a sportsman.
A victory is a defeat if it is other than fair.
@ Walter Camp, American Football
None but a thoroughly self-controlled man can make a success in football in any position.
It is far more demoralizing to confuse your own team than to mystify your opponents.
@ R. C. Lehmann, Rowing
There must be absolute harmony in every movement.
@ José Raúl Capablanca, Chess Fundamentals
Nobody can learn how to play well merely from the study of a book.
@ Edwin Lefèvre, Reminiscences of a Stock Operator
I never lose my temper over the stock market.
There is nothing new in Wall Street.
Whatever happens in the stock market to-day has happened before and will happen again.
I always made money when I was sure I was right before I began.
I must not begin to advance until I am sure I shall not have to retreat.
Getting sore at the market doesn't get you anywhere.
I never argue with the tape.
I had to be right, and so I waited.
It takes a man a long time to learn all the lessons of all his mistakes.
Nobody can make big money on what someone else tells him to do.
I am only right when I make money.
The game taught me the game.
No diagnosis, no prognosis. No prognosis, no profit.
@ Walter Bagehot, Lombard Street
Money will not manage itself.
Credit is a power which may grow, but cannot be constructed.
In wild periods of alarm, one failure makes many.
@ Charles Mackay, Extraordinary Popular Delusions
Men, it has been well said, think in herds; it will be seen that they go mad in herds.
Sober nations have all at once become desperate gamblers.
@ P. T. Barnum, The Art of Money Getting
Whatever is worth doing at all, is worth doing well.
True economy consists in always making the income exceed the out-go.
There is scarcely anything that drags a person down like debt.
Money is in some respects like fire; it is a very excellent servant but a terrible master.
Perseverance is sometimes but another word for self-reliance.
A constant hammering on one nail will generally drive it home at last.
Politeness and civility are the best capital ever invested in business.
@ Henry Ford, My Life and Work
Failure is only the opportunity more intelligently to begin again.
There is no disgrace in honest failure; there is disgrace in fearing to fail.
Life, as I see it, is not a location, but a journey.
@ Andrew Carnegie, Autobiography
It is a great mistake not to seize the opportunity.
@ Russell Conwell, Acres of Diamonds
Greatness consists not in the holding of some future office, but really consists in doing great deeds with little means.
Your wealth is too near to you. You are looking right over it.
@ Benjamin Franklin, The Way to Wealth
Lost time is never found again; and what we call time enough, always proves little enough.
Dost thou love life? Then do not squander time, for that is the stuff life is made of.
Sloth, like rust, consumes faster than labour wears, while the used key is always bright.
Sloth makes all things difficult, but industry all easy.
Early to bed, and early to rise, makes a man healthy, wealthy, and wise.
Industry pays debts, while despair increaseth them.
Diligence is the mother of good luck.
Plow deep, while sluggards sleep, and you shall have corn to sell and to keep.
One to-day is worth two to-morrows.
Never leave that till to-morrow, which you can do to-day.
Little strokes fell great oaks.
A small leak will sink a great ship.
Experience keeps a dear school, but fools will learn in no other.
Employ thy time well, if thou meanest to gain leisure.
Drive thy business, let not that drive thee.
Buy what thou hast no need of, and ere long thou shalt sell thy necessaries.
Creditors have better memories than debtors.
Rather go to bed supper-less, than rise in debt.
@ Theodore Roosevelt, The Strenuous Life
It is hard to fail, but it is worse never to have tried to succeed.
In this life we get nothing save by effort.
Freedom from effort in the present merely means that there has been stored up effort in the past.
Far better it is to dare mighty things, to win glorious triumphs, even though checkered by failure.
A mere life of ease is not in the end a very satisfactory life.
@ Theodore Roosevelt, inaugural address, 1905
Much has been given us, and much will rightfully be expected from us.
@ Abraham Lincoln, second inaugural address
With firmness in the right as God gives us to see the right, let us strive on to finish the work we are in.
@ Franklin D. Roosevelt, first inaugural address
The only thing we have to fear is fear itself.
Happiness lies not in the mere possession of money; it lies in the joy of achievement, in the thrill of creative effort.
@ John F. Kennedy, inaugural address
Ask not what your country can do for you; ask what you can do for your country.
Let us never negotiate out of fear. But let us never fear to negotiate.
Civility is not a sign of weakness, and sincerity is always subject to proof.
@ Thomas Jefferson, first inaugural address
Error of opinion may be tolerated where reason is left free to combat it.
@ Frederick Douglass, West India Emancipation speech, 1857
If there is no struggle there is no progress.
@ Frederick Douglass, My Bondage and My Freedom
A man's troubles are always half disposed of, when he finds endurance his only remedy.
@ Frederick Douglass, Narrative of the Life, on learning to read
From that moment, I understood the pathway from slavery to freedom.
@ W. E. B. Du Bois, The Souls of Black Folk
The way to truth and right lies in straightforward honesty, not in indiscriminate flattery.
@ Booker T. Washington, Up from Slavery
Merit, no matter under what skin found, is, in the long run, recognized and rewarded.
@ Booker T. Washington, Character Building
If you cannot learn to think, why, you will be of no use to yourself or anybody else.
Every effort that we are obliged to make to overcome obstacles will give us strength.
Make up your minds that you are going to overcome every discouragement.
You can make the future of your lives just what you want to make it.
@ Helen Keller, Optimism
I am never discouraged by absence of good.
Although the world is full of suffering, it is full also of the overcoming of it.
Optimism is the faith that leads to achievement.
Doubt and mistrust are the mere panic of timid imagination.
Optimism that does not count the cost is like a house builded on sand.
@ Helen Keller, The Story of My Life
Knowledge is love and light and vision.
Any teacher can take a child to the classroom, but not every teacher can make him learn.
@ Mary Wollstonecraft, A Vindication of the Rights of Woman
Strengthen the female mind by enlarging it, and there will be an end to blind obedience.
@ Ellen H. Richards, The Cost of Shelter
If life is made too easy, men will settle into indolent sterility.
@ Ralph Waldo Emerson, Circles
Nothing great was ever achieved without enthusiasm.
@ Ralph Waldo Emerson, Self-Reliance
Trust thyself: every heart vibrates to that iron string.
A foolish consistency is the hobgoblin of little minds.
What I must do is all that concerns me, not what the people think.
To be great is to be misunderstood.
Insist on yourself; never imitate.
Do your work, and I shall know you.
@ Ralph Waldo Emerson, The American Scholar
In self-trust all the virtues are comprehended.
Fear always springs from ignorance.
Success treads on every right step.
The day is always his who works in it with serenity and great aims.
@ Ralph Waldo Emerson, Compensation
For everything you gain, you lose something.
@ Ralph Waldo Emerson, Power
Concentration is the secret of strength in politics, in war, in trade.
The one prudence in life is concentration; the one evil is dissipation.
Practice is nine tenths.
@ Ralph Waldo Emerson, Representative Men
Every hero becomes a bore at last.
@ Henry David Thoreau, Walden
The mass of men lead lives of quiet desperation.
If one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.
What a man thinks of himself, that it is which determines, or rather indicates, his fate.
It is never too late to give up our prejudices.
As if you could kill time without injuring eternity.
Men have become the tools of their tools.
It is a characteristic of wisdom not to do desperate things.
What old people say you cannot do, you try and find that you can.
The cost of a thing is the amount of what I will call life which is required to be exchanged for it, immediately or in the long run.
@ William James, The Principles of Psychology
The art of being wise is the art of knowing what to overlook.
@ William James, Talks to Teachers
Keep the faculty of effort alive in you by a little gratuitous exercise every day.
Seize the very first possible opportunity to act on every resolution you make.
Never suffer an exception to occur till the new habit is securely rooted in your life.
Every good that is worth possessing must be paid for in strokes of daily effort.
Continuity of training is the great means of making the nervous system act infallibly right.
There is no more miserable human being than one in whom nothing is habitual but indecision.
@ Arnold Bennett, How to Live on 24 Hours a Day
You wake up in the morning, and lo! your purse is magically filled with twenty-four hours.
You cannot waste the next hour; it is kept for you.
The chief beauty about the constant supply of time is that you cannot waste it in advance.
Beware of undertaking too much at the start.
Just jump. Take hold of your nerves, and jump.
Most people who are ruined are ruined by attempting too much.
Do not despair. Continue. Keep it up. You will succeed.
@ Samuel Smiles, Self-Help
Heaven helps those who help themselves.
Failure is the best discipline of the true worker.
It is not the result in any case that is to be regarded so much as the aim and the effort.
The school of toil is the noblest of schools.
A man perfects himself by work more than by reading.
@ Orison Swett Marden, Pushing to the Front
Don't wait for extraordinary opportunities. Seize common occasions and make them great.
The lack of opportunity is ever the excuse of a weak, vacillating mind.
Golden opportunities are nothing to laziness, but industry makes the commonest chances golden.
@ James Allen, As a Man Thinketh
Good thoughts bear good fruit, bad thoughts bad fruit.
If you would protect your body, guard your mind.
Circumstance does not make the man; it reveals him to himself.
Men do not attract that which they want, but that which they are.
A man cannot directly choose his circumstances, but he can choose his thoughts.
Doubt and fear are the great enemies of knowledge.
He who would accomplish little must sacrifice little.
Dream lofty dreams, and as you dream, so shall you become.
Self-control is strength; right thought is mastery; calmness is power.
@ Marcus Aurelius, Meditations
Do not act as if thou wert going to live ten thousand years.
Give thyself leisure to learn some good thing, and cease roving and wandering to and fro.
Meddle not with many things, if thou wilt live cheerfully.
Be neither a great talker, nor a great undertaker.
Whilst yet thou livest, whilst thou mayest, be good.
Hast thou reason? I have. Why then makest thou not use of it?
A man cannot any whither retire better than to his own soul.
@ Epictetus, Discourses
First say to yourself what you would be; and then do what you have to do.
@ Epictetus, Golden Sayings
Great is the combat, divine the task!
All great things are slow of growth.
It is impossible for a man to begin to learn what he has a conceit that he already knows.
If you do not wish to be prone to anger, do not feed the habit.
Resolve, now if never before, to approve thyself to thyself.
@ Epictetus, Enchiridion
Men are disturbed not by things, but by the views which they take of things.
There are things which are within our power, and there are things which are beyond our power.
Demand not that events should happen as you wish; but wish them to happen as they do happen, and you will go on well.
Everything has two handles: one by which it may be borne, another by which it cannot.
Sickness is an impediment to the body, but not to the will unless itself pleases.
@ Seneca, On the Shortness of Life
It is not that we have a short space of time, but that we waste much of it.
@ Seneca, On Providence
Fire tries gold, misfortune tries brave men.
It does not matter what you bear, but how you bear it.
Unbroken prosperity cannot bear a single blow.
No tree which the wind does not often blow against is firm and strong.
Familiarity with danger leads us to despise it.
Do you not blush to spend so long a time in dreading what takes so short a time to do?
Courage loves a lofty path.
@ Aristotle, Nicomachean Ethics
It is not one swallow or one fine day that makes a spring.
@ Confucius, Analects
Is it not pleasant to learn with a constant perseverance and application?
Learning without thought is labour lost; thought without learning is perilous.
Learn as if you could not reach your object, and were always fearing also lest you should lose it.
They who know the truth are not equal to those who love it.
When you have faults, do not fear to abandon them.
The superior man wishes to be slow in his speech and earnest in his conduct.
The cautious seldom err.
I am not concerned that I am not known, I seek to be worthy to be known.
The will of even a common man cannot be taken from him.
When the year becomes cold, then we know how the pine and the cypress are the last to lose their leaves.
What I do not wish men to do to me, I also wish not to do to men.
@ Lao Tzu, Tao Te Ching
The journey of a thousand li commenced with a single step.
He who knows other men is discerning; he who knows himself is intelligent.
He who overcomes others is strong; he who overcomes himself is mighty.
The soft overcomes the hard; and the weak the strong.
All difficult things in the world are sure to arise from a previous state in which they were easy.
He who is satisfied with his lot is rich.
He who lightly promises is sure to keep but little faith.
Action should be taken before a thing has made its appearance.
@ The Dhammapada
All that we are is the result of what we have thought.
Earnestness is the path of immortality, thoughtlessness the path of death.
If another conquer himself, he is the greatest of conquerors.
Self is the lord of self, who else could be the lord?
Let a man overcome anger by love, let him overcome evil by good.
You yourself must make an effort.
Rouse thyself by thyself, examine thyself by thyself.
Through zeal knowledge is gotten, through lack of zeal knowledge is lost.
@ Sun Tzu, The Art of War
If you know the enemy and know yourself, you need not fear the result of a hundred battles.
The opportunity of defeating the enemy is provided by the enemy himself.
What the ancients called a clever fighter is one who not only wins, but excels in winning with ease.
The victorious strategist only seeks battle after the victory has been won.
He will win who knows when to fight and when not to fight.
Do not repeat the tactics which have gained you one victory.
Let your rapidity be that of the wind, your compactness that of the forest.
Ponder and deliberate before you make a move.
Energy may be likened to the bending of a crossbow; decision, to the releasing of the trigger.
@ Goethe, Maxims and Reflections
How can a man come to know himself? Never by thinking, but by doing.
What is your duty? The claims of the day.
Unqualified activity, of whatever kind, leads at last to bankruptcy.
When I err, every one can see it; but not when I lie.
With knowledge grows doubt.
Nothing is more terrible than ignorance in action.
Character calls forth character.
@ La Rochefoucauld, Maxims
If we never flattered ourselves the flattery of others would not hurt us.
He is really wise who is nettled at nothing.
Philosophy triumphs easily over past evils and future evils; but present evils triumph over it.
Sovereign ability consists in knowing the value of things.
It is not enough to have great qualities, we should also have the management of them.
Perfect valour is to do without witnesses what one would do before all the world.
There is great ability in knowing how to conceal one's ability.
@ Francis Bacon, Essays
Prosperity doth best discover vice, but adversity doth best discover virtue.
@ Blaise Pascal, Pensées
People are generally better persuaded by the reasons which they have themselves discovered.
The last thing one settles in writing a book is what one should put in first.
@ Niccolò Machiavelli, The Prince
Men are always adverse to enterprises where difficulties can be seen.
@ John Stuart Mill, On Liberty
Over himself, over his own body and mind, the individual is sovereign.
@ Samuel Johnson, Rasselas
Great works are performed, not by strength, but perseverance.
Nothing will ever be attempted if all possible objections must be first overcome.
Few things are impossible to diligence and skill.
Many things difficult to design prove easy to performance.
Knowledge is more than equivalent to force.
@ Aesop, Fables
Look before you leap.
Slow but steady wins the race.
It is wise to turn circumstances to good account.
Fair weather friends are not worth much.
The loiterer often blames delay on his more active friend.
Self-help is the best help.
No arguments will give courage to the coward.
The value is in the worth, not in the number.
Zeal should not outrun discretion.
Those who suffer most cry out the least.
@ Proverbs
He that walketh with wise men shall be wise.
A good name is rather to be chosen than great riches.
Iron sharpeneth iron; so a man sharpeneth the countenance of his friend.
Go to the ant, thou sluggard; consider her ways, and be wise.
The hand of the diligent maketh rich.
Pride goeth before destruction, and an haughty spirit before a fall.
A soft answer turneth away wrath.
A just man falleth seven times, and riseth up again.
If thou faint in the day of adversity, thy strength is small.
A merry heart doeth good like a medicine.
In all labour there is profit: but the talk of the lips tendeth only to penury.
In the multitude of counsellors there is safety.
Hope deferred maketh the heart sick: but when the desire cometh, it is a tree of life.
Let another man praise thee, and not thine own mouth.
He that is slow to anger is better than the mighty; and he that ruleth his spirit than he that taketh a city.
@ Ecclesiastes
Whatsoever thy hand findeth to do, do it with thy might.
The race is not to the swift, nor the battle to the strong.
To every thing there is a season, and a time to every purpose under the heaven.
Better is the end of a thing than the beginning thereof.
He that observeth the wind shall not sow; and he that regardeth the clouds shall not reap.
The sleep of a labouring man is sweet.
@ Isaiah
They shall run, and not be weary; and they shall walk, and not faint.
@ Psalms
Weeping may endure for a night, but joy cometh in the morning.
@ 1 Corinthians
So run, that ye may obtain.
@ Hebrews
Let us run with patience the race that is set before us.
@ Galatians
Let us not be weary in well doing: for in due season we shall reap, if we faint not.
@ William Shakespeare, Measure for Measure
Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.
@ William Shakespeare, Hamlet
The readiness is all.
There is nothing either good or bad, but thinking makes it so.
Give every man thy ear, but few thy voice.
Suit the action to the word, the word to the action.
We know what we are, but know not what we may be.
@ William Shakespeare, Julius Caesar
There is a tide in the affairs of men, which, taken at the flood, leads on to fortune.
Men at some time are masters of their fates.
Cowards die many times before their deaths; the valiant never taste of death but once.
@ William Shakespeare, Macbeth
Screw your courage to the sticking-place, and we'll not fail.
Come what come may, time and the hour runs through the roughest day.
The labour we delight in physics pain.
Present fears are less than horrible imaginings.
@ William Shakespeare, The Merchant of Venice
How far that little candle throws his beams! So shines a good deed in a naughty world.
If to do were as easy as to know what were good to do, chapels had been churches and poor men's cottages princes' palaces.
@ William Shakespeare, Othello
Men should be what they seem.
How poor are they that have not patience! What wound did ever heal but by degrees?
Our bodies are our gardens, to the which our wills are gardeners.
@ William Shakespeare, Romeo and Juliet
Wisely and slow; they stumble that run fast.
@ William Shakespeare, A Midsummer Night's Dream
Though she be but little, she is fierce.
@ William Shakespeare, Antony and Cleopatra
To business that we love we rise betime, and go to't with delight.
@ John Milton, Paradise Lost
Long is the way and hard, that out of Hell leads up to light.
The mind is its own place, and in itself can make a Heaven of Hell, a Hell of Heaven.
Awake, arise, or be for ever fallen!
What though the field be lost? All is not lost.
@ Alexander Pope, An Essay on Criticism
A little learning is a dangerous thing.
To err is human, to forgive, divine.
Fools rush in where angels fear to tread.
True ease in writing comes from art, not chance.
@ Alfred, Lord Tennyson, Ulysses
To strive, to seek, to find, and not to yield.
@ Robert Browning, Andrea del Sarto
Ah, but a man's reach should exceed his grasp, or what's a heaven for?
@ William Ernest Henley, Invictus
I am the master of my fate, I am the captain of my soul.
@ Rudyard Kipling, If
If you can fill the unforgiving minute with sixty seconds' worth of distance run, yours is the Earth and everything that's in it.
@ Henry Wadsworth Longfellow, A Psalm of Life
Let us, then, be up and doing, with a heart for any fate.
Art is long, and Time is fleeting.
@ Henry Wadsworth Longfellow, The Village Blacksmith
Something attempted, something done, has earned a night's repose.
@ Henry Wadsworth Longfellow, The Rainy Day
Into each life some rain must fall.
@ Emily Dickinson
We never know how high we are till we are called to rise.
Success is counted sweetest by those who ne'er succeed.
Hope is the thing with feathers that perches in the soul.
@ Walt Whitman, Song of Myself
I exist as I am, that is enough.
I am large, I contain multitudes.
Not I, not any one else can travel that road for you, you must travel it for yourself.
Battles are lost in the same spirit in which they are won.
Failing to fetch me at first keep encouraged, missing me one place search another.
@ Walt Whitman, Song of the Open Road
Afoot and light-hearted I take to the open road, healthy, free, the world before me.
From any fruition of success, no matter what, shall come forth something to make a greater struggle necessary.
@ Walt Whitman, Passage to India
Sail forth, steer for the deep waters only.
@ Robert Frost, A Servant to Servants
The best way out is always through.
@ Robert Frost, Mending Wall
Good fences make good neighbours.
@ Robert Frost, Snow
You can't get too much winter in the winter.
@ Rabindranath Tagore, Stray Birds
Let life be beautiful like summer flowers and death like autumn leaves.
If you shed tears when you miss the sun, you also miss the stars.
Rest belongs to the work as the eyelids to the eyes.
Do not blame your food because you have no appetite.
We come nearest to the great when we are great in humility.
We read the world wrong and say that it deceives us.
@ Kahlil Gibran, The Prophet
Work is love made visible.
Your pain is the breaking of the shell that encloses your understanding.
@ Herman Melville, Moby-Dick
I know not all that may be coming, but be it what it will, I'll go to it laughing.
Ignorance is the parent of fear.
I try all things; I achieve what I can.
To produce a mighty book, you must choose a mighty theme.
It is not down in any map; true places never are.
A whale-ship was my Yale College and my Harvard.
@ Jane Austen, Sense and Sensibility
Know your own happiness. You want nothing but patience, or give it a more fascinating name, call it hope.
@ Jane Austen, Emma
Seldom, very seldom, does complete truth belong to any human disclosure.
I always deserve the best treatment, because I never put up with any other.
@ Lewis Carroll, Alice's Adventures in Wonderland
Begin at the beginning, and go on till you come to the end: then stop.
Everything's got a moral, if only you can find it.
@ Mark Twain, Pudd'nhead Wilson
Training is everything. The peach was once a bitter almond; cauliflower is nothing but cabbage with a college education.
Habit is habit, and not to be flung out of the window by any man, but coaxed down-stairs a step at a time.
Let us endeavor so to live that when we come to die even the undertaker will be sorry.
@ Oscar Wilde, Lady Windermere's Fan
We are all in the gutter, but some of us are looking at the stars.
Experience is the name every one gives to their mistakes.
I can resist everything except temptation.
@ George Bernard Shaw, Maxims for Revolutionists
Activity is the only road to knowledge.
Liberty means responsibility. That is why most men dread it.
The reasonable man adapts himself to the world: the unreasonable one persists in trying to adapt the world to himself.
@ Robert Louis Stevenson, Virginibus Puerisque
The cruellest lies are often told in silence.
Old and young, we are all on our last cruise.
`);

if (typeof module !== "undefined") module.exports = { LIFE_QUOTES: LIFE_QUOTES };
