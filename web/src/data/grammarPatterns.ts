export interface GrammarPatternItem {
  id: string;
  group: string;
  pattern: string;
  meaning: string;
  example?: {
    ja: string;
    en: string;
  };
}

export const N5_GRAMMAR_PATTERNS: GrammarPatternItem[] = [
  // Lesson 1
  { id: 'n5-1', group: 'Lesson 1', pattern: '〜は〜です', meaning: 'A is B (polite copula)', example: { ja: 'わたしは がくせいです。', en: 'I am a student.' } },
  { id: 'n5-2', group: 'Lesson 1', pattern: '〜は〜じゃありません', meaning: 'A is not B', example: { ja: 'わたしは いしゃじゃありません。', en: 'I am not a doctor.' } },
  { id: 'n5-3', group: 'Lesson 1', pattern: '〜は〜ですか', meaning: 'Is A B? (yes/no question)', example: { ja: 'あなたは かいしゃいんですか。', en: 'Are you a company employee?' } },
  { id: 'n5-4', group: 'Lesson 1', pattern: '〜も〜です', meaning: 'A is also B', example: { ja: 'たなかさんも にほんじんです。', en: 'Mr. Tanaka is also Japanese.' } },
  { id: 'n5-5', group: 'Lesson 1', pattern: '〜は〜さんです', meaning: 'Polite name suffix (-san)', example: { ja: 'あのかたは さとうさんです。', en: 'That person is Ms. Sato.' } },
  // Lesson 2
  { id: 'n5-6', group: 'Lesson 2', pattern: 'これ／それ／あれは 〜です', meaning: 'This / that / that over there is ~', example: { ja: 'これは にほんごの ほんです。', en: 'This is a Japanese book.' } },
  { id: 'n5-7', group: 'Lesson 2', pattern: 'この／その／あの〜は 〜です', meaning: 'This / that / that ~ is ~', example: { ja: 'この かさは わたしのです。', en: 'This umbrella is mine.' } },
  { id: 'n5-8', group: 'Lesson 2', pattern: '〜の〜', meaning: 'Possession / noun modification (of / ’s)', example: { ja: 'それは せんせいの かばんです。', en: 'That is the teacher’s bag.' } },
  { id: 'n5-9', group: 'Lesson 2', pattern: 'そうです', meaning: 'That is right / so', example: { ja: 'はい、そうです。', en: 'Yes, that is right.' } },
  { id: 'n5-10', group: 'Lesson 2', pattern: 'そうじゃありません', meaning: 'That is not right / not so', example: { ja: 'いいえ、そうじゃありません。', en: 'No, that is not right.' } },
  // Lesson 3
  { id: 'n5-11', group: 'Lesson 3', pattern: 'ここ／そこ／あそこは 〜です', meaning: 'Here / there / over there is ~', example: { ja: 'ここは きょうしつです。', en: 'Here is the classroom.' } },
  { id: 'n5-12', group: 'Lesson 3', pattern: '〜は ここ／そこ／あそこです', meaning: '~ is here / there / over there', example: { ja: 'トイレは あそこです。', en: 'The restroom is over there.' } },
  { id: 'n5-13', group: 'Lesson 3', pattern: '〜は どこ ですか', meaning: 'Where is ~?', example: { ja: 'えきは どこですか。', en: 'Where is the station?' } },
  { id: 'n5-14', group: 'Lesson 3', pattern: '〜の〜 (origin/maker)', meaning: 'Origin, country, or brand of ~', example: { ja: 'これは にほんの くるまです。', en: 'This is a Japanese car.' } },
  // Lesson 4
  { id: 'n5-15', group: 'Lesson 4', pattern: '〜は 〜時 〜分 です', meaning: 'Telling time (hour and minute)', example: { ja: 'いま くじ じゅっぷんです。', en: 'It is 9:10 now.' } },
  { id: 'n5-16', group: 'Lesson 4', pattern: '〜は 〜から 〜まで です', meaning: '~ is from A until B', example: { ja: 'ぎんこうは くじから さんじまでです。', en: 'The bank is open from 9 to 3.' } },
  { id: 'n5-17', group: 'Lesson 4', pattern: '〜は 〜から 〜まで 〜ます', meaning: 'Do ~ from A until B', example: { ja: 'まいにち くじから ごじまで はたらきます。', en: 'I work from 9 to 5 every day.' } },
  { id: 'n5-18', group: 'Lesson 4', pattern: '〜は 〜に 〜ます', meaning: 'Action at a specific time (に)', example: { ja: 'まいあさ ろくじに おきます。', en: 'I wake up at 6 every morning.' } },
  { id: 'n5-19', group: 'Lesson 4', pattern: '〜は いつ 〜ますか', meaning: 'When do you ~?', example: { ja: 'たんじょうびは いつですか。', en: 'When is your birthday?' } },
  // Lesson 5
  { id: 'n5-20', group: 'Lesson 5', pattern: '〜へ 行きます／来ます／帰ります', meaning: 'Go / come / return toward ~ (へ)', example: { ja: 'あした きょうとへ 行きます。', en: 'I will go to Kyoto tomorrow.' } },
  { id: 'n5-21', group: 'Lesson 5', pattern: '〜に 行きます／来ます／帰ります', meaning: 'Go / come / return to ~ (に)', example: { ja: 'うちへ 帰ります。', en: 'I will go back home.' } },
  { id: 'n5-22', group: 'Lesson 5', pattern: '〜から 行きます／来ます／帰ります', meaning: 'Go / come / return from ~', example: { ja: 'インドから 来ました。', en: 'I came from India.' } },
  { id: 'n5-23', group: 'Lesson 5', pattern: '〜と 行きます／来ます／帰ります', meaning: 'Go / come / return together with ~', example: { ja: 'ともだちと えいがかんへ 行きます。', en: 'I go to the cinema with a friend.' } },
  { id: 'n5-24', group: 'Lesson 5', pattern: '〜で 行きます／来ます／帰ります', meaning: 'Go / come / return by means of ~', example: { ja: 'でんしゃで かいしゃへ 行きます。', en: 'I go to work by train.' } },
  // Lesson 6
  { id: 'n5-25', group: 'Lesson 6', pattern: '〜を 〜ます', meaning: 'Direct object marker (を)', example: { ja: 'まいあさ パンを たべます。', en: 'I eat bread every morning.' } },
  { id: 'n5-26', group: 'Lesson 6', pattern: '〜を します', meaning: 'Do / play ~', example: { ja: 'しゅうまつに サッカーを します。', en: 'I play soccer on weekends.' } },
  { id: 'n5-27', group: 'Lesson 6', pattern: '〜で 〜ます', meaning: 'Action taking place at ~ (location で)', example: { ja: 'としょかんで べんきょうします。', en: 'I study at the library.' } },
  // Lesson 7
  { id: 'n5-28', group: 'Lesson 7', pattern: '〜を あげます', meaning: 'Give ~ (object)', example: { ja: 'ともだちに はなを あげます。', en: 'I give flowers to my friend.' } },
  { id: 'n5-29', group: 'Lesson 7', pattern: '〜に あげます', meaning: 'Give to ~ (recipient)', example: { ja: 'ははに プレゼントを あげました。', en: 'I gave a present to my mother.' } },
  { id: 'n5-30', group: 'Lesson 7', pattern: '〜に もらいます', meaning: 'Receive from ~', example: { ja: 'せんせいに ほんを もらいました。', en: 'I received a book from my teacher.' } },
  { id: 'n5-31', group: 'Lesson 7', pattern: '〜から もらいます', meaning: 'Receive from ~ (person/organization)', example: { ja: 'かいしゃから きゅうりょうを もらいます。', en: 'I receive my salary from the company.' } },
  { id: 'n5-32', group: 'Lesson 7', pattern: 'もう 〜ました', meaning: 'Already did ~', example: { ja: 'もう ひるごはんを たべました。', en: 'I already ate lunch.' } },
  { id: 'n5-33', group: 'Lesson 7', pattern: 'まだ 〜ていません', meaning: 'Have not done ~ yet', example: { ja: 'まだ しゅくだいを していません。', en: 'I haven’t done my homework yet.' } },
  // Lesson 8
  { id: 'n5-34', group: 'Lesson 8', pattern: '〜は 〜が 好きです', meaning: '~ likes ~', example: { ja: 'わたしは おんがくが 好きです。', en: 'I like music.' } },
  { id: 'n5-35', group: 'Lesson 8', pattern: '〜は 〜が 嫌いです', meaning: '~ dislikes ~', example: { ja: 'かれは なっとうが 嫌いです。', en: 'He dislikes natto.' } },
  { id: 'n5-36', group: 'Lesson 8', pattern: '〜は 〜が 上手です', meaning: '~ is good at ~', example: { ja: 'かのじょは りょうりが 上手です。', en: 'She is good at cooking.' } },
  { id: 'n5-37', group: 'Lesson 8', pattern: '〜は 〜が 下手です', meaning: '~ is poor at ~', example: { ja: 'わたしは えが 下手です。', en: 'I am bad at drawing.' } },
  // Lesson 9
  { id: 'n5-38', group: 'Lesson 9', pattern: '〜は 〜が あります', meaning: 'Have / there is ~ (inanimate)', example: { ja: 'きょうは じかんが あります。', en: 'I have time today.' } },
  { id: 'n5-39', group: 'Lesson 9', pattern: '〜は 〜が います', meaning: 'Have / there is ~ (animate)', example: { ja: 'わたしは いぬが います。', en: 'I have a dog.' } },
  // Lesson 10
  { id: 'n5-40', group: 'Lesson 10', pattern: '〜に 〜が あります', meaning: 'In ~, there is ~ (inanimate)', example: { ja: 'つくえの うえに ほんが あります。', en: 'There is a book on the desk.' } },
  { id: 'n5-41', group: 'Lesson 10', pattern: '〜に 〜が います', meaning: 'In ~, there is ~ (animate)', example: { ja: 'こうえんに ねこが います。', en: 'There is a cat in the park.' } },
  { id: 'n5-42', group: 'Lesson 10', pattern: '〜は 〜に あります', meaning: '~ is at/in ~ (inanimate)', example: { ja: 'ゆうびんきょくは えきの となりに あります。', en: 'The post office is next to the station.' } },
  { id: 'n5-43', group: 'Lesson 10', pattern: '〜は 〜に います', meaning: '~ is at/in ~ (animate)', example: { ja: 'せんせいは きょうしつに います。', en: 'The teacher is in the classroom.' } },
  // Lesson 11
  { id: 'n5-44', group: 'Lesson 11', pattern: '〜は 〜が 〜人 います', meaning: 'Counting people / quantities', example: { ja: 'かぞくは よにん います。', en: 'There are four people in my family.' } },
  { id: 'n5-45', group: 'Lesson 11', pattern: 'Counter usage patterns', meaning: 'Japanese counters (つ, 枚, 台, 人, etc.)', example: { ja: 'りんごを みっつ ください。', en: 'Three apples, please.' } },
  // Lesson 12
  { id: 'n5-46', group: 'Lesson 12', pattern: 'Adjective present affirmative', meaning: 'い-adj です / な-adj です', example: { ja: 'この へやは ひろいです。', en: 'This room is spacious.' } },
  { id: 'n5-47', group: 'Lesson 12', pattern: 'Adjective past affirmative', meaning: 'い-adj かったです / な-adj でした', example: { ja: 'きのうは さむかったです。', en: 'Yesterday was cold.' } },
  { id: 'n5-48', group: 'Lesson 12', pattern: 'Adjective negative', meaning: 'い-adj くないです / な-adj じゃありません', example: { ja: 'この テストは むずかしくないです。', en: 'This test is not difficult.' } },
  // Lesson 13
  { id: 'n5-49', group: 'Lesson 13', pattern: '〜が 欲しいです', meaning: 'Want ~ (object)', example: { ja: 'あたらしい パソコンが 欲しいです。', en: 'I want a new computer.' } },
  { id: 'n5-50', group: 'Lesson 13', pattern: '〜たいです', meaning: 'Want to do ~ (verb stem + たい)', example: { ja: 'にほんへ 行きたいです。', en: 'I want to go to Japan.' } },
  // Lesson 14
  { id: 'n5-51', group: 'Lesson 14', pattern: '〜てください', meaning: 'Please do ~', example: { ja: 'ここに なまえを かいてください。', en: 'Please write your name here.' } },
  { id: 'n5-52', group: 'Lesson 14', pattern: '〜てもいいです', meaning: 'May I / it is okay to ~', example: { ja: 'しゃしんを とってもいいですか。', en: 'May I take a photo?' } },
  { id: 'n5-53', group: 'Lesson 14', pattern: '〜てはいけません', meaning: 'Must not / not allowed to ~', example: { ja: 'ここで たばこを すってはいけません。', en: 'You must not smoke here.' } },
  // Lesson 15
  { id: 'n5-54', group: 'Lesson 15', pattern: '〜ています', meaning: 'Ongoing action / current state', example: { ja: 'いま あめが ふっています。', en: 'It is raining right now.' } },
  // Lesson 16
  { id: 'n5-55', group: 'Lesson 16', pattern: '〜て 〜て 〜ます', meaning: 'Connecting multiple actions in sequence', example: { ja: 'あさ おきて、シャワーを あびて、でかけます。', en: 'I wake up, take a shower, and go out.' } },
  { id: 'n5-56', group: 'Lesson 16', pattern: '〜てから 〜ます', meaning: 'After doing ~, do ~', example: { ja: 'しごとが おわってから、うちへ 帰ります。', en: 'After work finishes, I go home.' } },
  // Lesson 17
  { id: 'n5-57', group: 'Lesson 17', pattern: '〜ないでください', meaning: 'Please do not ~', example: { ja: 'わすれないでください。', en: 'Please do not forget.' } },
  { id: 'n5-58', group: 'Lesson 17', pattern: '〜なければなりません', meaning: 'Must / have to ~', example: { ja: 'くすりを のまなければなりません。', en: 'I have to take medicine.' } },
  { id: 'n5-59', group: 'Lesson 17', pattern: '〜なくてもいいです', meaning: 'Do not have to ~', example: { ja: 'あしたは こなくてもいいです。', en: 'You don’t have to come tomorrow.' } },
  // Lesson 18
  { id: 'n5-60', group: 'Lesson 18', pattern: '〜ことができます', meaning: 'Can / be able to do ~', example: { ja: 'かんじを よむことができます。', en: 'I can read kanji.' } },
  { id: 'n5-61', group: 'Lesson 18', pattern: '〜前に 〜ます', meaning: 'Before doing ~', example: { ja: 'ねる前に ほんを よみます。', en: 'I read a book before sleeping.' } },
  // Lesson 19
  { id: 'n5-62', group: 'Lesson 19', pattern: '〜たことがあります', meaning: 'Have experienced doing ~ before', example: { ja: 'ふじさんに のぼったことがあります。', en: 'I have climbed Mt. Fuji before.' } },
  { id: 'n5-63', group: 'Lesson 19', pattern: '〜たり 〜たり します', meaning: 'Do things like ~ and ~', example: { ja: 'にちようびは そうじしたり、本を よんだりします。', en: 'On Sundays I do things like cleaning and reading.' } },
  // Lesson 20
  { id: 'n5-64', group: 'Lesson 20', pattern: 'Plain form usage', meaning: 'Casual / dictionary / た / ない forms', example: { ja: 'あした 東京へ 行く？', en: 'Are you going to Tokyo tomorrow? (casual)' } },
  // Lesson 21
  { id: 'n5-65', group: 'Lesson 21', pattern: '〜と思います', meaning: 'I think that ~', example: { ja: 'あしたは はれると思います。', en: 'I think it will be sunny tomorrow.' } },
  { id: 'n5-66', group: 'Lesson 21', pattern: '〜と言います', meaning: 'Say that ~', example: { ja: 'かれは 「ありがとう」と言いました。', en: 'He said “Thank you.”' } },
  // Lesson 22
  { id: 'n5-67', group: 'Lesson 22', pattern: '〜とき 〜ます', meaning: 'When ~, do ~', example: { ja: 'ひまなとき、テレビを みます。', en: 'When I am free, I watch TV.' } },
  // Lesson 23
  { id: 'n5-68', group: 'Lesson 23', pattern: '〜と 〜ます', meaning: 'Whenever / if ~, ~ happens naturally', example: { ja: 'この ボタンを おすと、おつりが でます。', en: 'When you press this button, change comes out.' } },
  // Lesson 24
  { id: 'n5-69', group: 'Lesson 24', pattern: '〜てあげます', meaning: 'Do ~ as a favor for someone', example: { ja: 'ともだちに にもつを もってあげました。', en: 'I carried the luggage for my friend.' } },
  { id: 'n5-70', group: 'Lesson 24', pattern: '〜てくれます', meaning: 'Someone does ~ as a favor for me', example: { ja: '母が べんとうを つくってくれました。', en: 'My mother made a bento for me.' } },
  { id: 'n5-71', group: 'Lesson 24', pattern: '〜てもらいます', meaning: 'Have someone do ~ for me', example: { ja: 'せんせいに まちがいを なおしてもらいました。', en: 'I had the teacher correct my mistakes.' } },
  // Lesson 25
  { id: 'n5-72', group: 'Lesson 25', pattern: '〜たら 〜ます', meaning: 'If / when ~ happens', example: { ja: 'じかんが あったら、あそびに 来てください。', en: 'If you have time, please come visit.' } },
  { id: 'n5-73', group: 'Lesson 25', pattern: '〜たら どうですか', meaning: 'Why don’t you ~? (suggestion)', example: { ja: 'すこし やすんだら どうですか。', en: 'Why don’t you rest a little?' } },
];

export const N4_GRAMMAR_PATTERNS: GrammarPatternItem[] = [
  // Lesson 26
  { id: 'n4-1', group: 'Lesson 26', pattern: '〜んです／〜のです', meaning: 'Explanatory / emphatic tone', example: { ja: 'あした テストが あるんです。', en: 'The thing is, I have a test tomorrow.' } },
  { id: 'n4-2', group: 'Lesson 26', pattern: '〜んですか', meaning: 'Asking for explanation / confirmation', example: { ja: 'どうしたんですか。', en: 'What happened?' } },
  { id: 'n4-3', group: 'Lesson 26', pattern: '〜んですが', meaning: 'Softening a request or introducing a topic', example: { ja: 'ちゅうしゃじょうを つかいたいんですが。', en: 'I’d like to use the parking lot, if possible…' } },
  { id: 'n4-4', group: 'Lesson 26', pattern: '〜ていただけませんか', meaning: 'Could you kindly ~ for me?', example: { ja: 'みちを おしえていただけませんか。', en: 'Could you kindly tell me the way?' } },
  { id: 'n4-5', group: 'Lesson 26', pattern: '〜ましょうか', meaning: 'Shall I / shall we ~?', example: { ja: 'にもつを もちましょうか。', en: 'Shall I carry your luggage?' } },
  // Lesson 27
  { id: 'n4-6', group: 'Lesson 27', pattern: '〜しか 〜ません', meaning: 'Nothing but / only ~ (with negative)', example: { ja: 'せんえんしか ありません。', en: 'I only have 1,000 yen.' } },
  { id: 'n4-7', group: 'Lesson 27', pattern: '〜だけ', meaning: 'Only / just ~', example: { ja: 'きょうは すこしだけ はたらきます。', en: 'I will work just a little today.' } },
  { id: 'n4-8', group: 'Lesson 27', pattern: '〜ばかり', meaning: 'Nothing but / always ~', example: { ja: 'かれは ゲームばかり しています。', en: 'He does nothing but play games.' } },
  { id: 'n4-9', group: 'Lesson 27', pattern: '〜のに (purpose/place use)', meaning: 'For the purpose of / used for ~', example: { ja: 'この はさみは 花を きるのに つかいます。', en: 'These scissors are used for cutting flowers.' } },
  { id: 'n4-10', group: 'Lesson 27', pattern: '〜で (limit)', meaning: 'Within / for (time, price, quantity limit)', example: { ja: 'えきまで 10分で 行けます。', en: 'You can get to the station in 10 minutes.' } },
  // Lesson 28
  { id: 'n4-11', group: 'Lesson 28', pattern: '〜ながら 〜ます', meaning: 'While doing A, do B simultaneously', example: { ja: 'おんがくを ききながら べんきょうします。', en: 'I study while listening to music.' } },
  { id: 'n4-12', group: 'Lesson 28', pattern: '〜し', meaning: 'Listing reasons / qualities (and besides)', example: { ja: 'この みせは やすいし、おいしいです。', en: 'This shop is cheap, and delicious too.' } },
  { id: 'n4-13', group: 'Lesson 28', pattern: '〜それで (reason)', meaning: 'Because of that / so', example: { ja: 'あめが ふりました。それで、中止になりました。', en: 'It rained. Because of that, it was cancelled.' } },
  { id: 'n4-14', group: 'Lesson 28', pattern: '〜ので', meaning: 'Because / since (soft reason)', example: { ja: 'あたまが いたいので、はやめに 帰ります。', en: 'Since I have a headache, I will go home early.' } },
  // Lesson 29
  { id: 'n4-15', group: 'Lesson 29', pattern: '〜ています (resultant state)', meaning: 'State resulting from an action', example: { ja: 'まどが あいています。', en: 'The window is open.' } },
  { id: 'n4-16', group: 'Lesson 29', pattern: '〜てしまいました', meaning: 'Finished completely / did by mistake (past)', example: { ja: 'かさを わすれてしまいました。', en: 'I accidentally forgot my umbrella.' } },
  { id: 'n4-17', group: 'Lesson 29', pattern: '〜てしまいます', meaning: 'Will finish completely / end up doing', example: { ja: 'きょうじゅうに よんでしまいます。', en: 'I will finish reading it by the end of today.' } },
  { id: 'n4-18', group: 'Lesson 29', pattern: '〜ちゃいました／〜じゃいました', meaning: 'Casual form of 〜てしまいました', example: { ja: 'ケーキを 全部 たべちゃいました。', en: 'I ended up eating all the cake.' } },
  // Lesson 30
  { id: 'n4-19', group: 'Lesson 30', pattern: '〜てあります', meaning: 'Something has been intentionally left in a state', example: { ja: 'テーブルに 花が かざってあります。', en: 'Flowers have been arranged on the table.' } },
  { id: 'n4-20', group: 'Lesson 30', pattern: '〜ておきます', meaning: 'Do ~ in advance / preparation', example: { ja: 'りょこうの まえに きっぷを かっておきます。', en: 'I’ll buy the tickets ahead of the trip.' } },
  { id: 'n4-21', group: 'Lesson 30', pattern: '〜ておいてください', meaning: 'Please do ~ in advance / leave it as is', example: { ja: 'へやを そうじしておいてください。', en: 'Please clean the room in advance.' } },
  { id: 'n4-22', group: 'Lesson 30', pattern: '〜ておきました', meaning: 'Did ~ in advance', example: { ja: 'ホテルを よやくしておきました。', en: 'I booked the hotel in advance.' } },
  // Lesson 31
  { id: 'n4-23', group: 'Lesson 31', pattern: 'Volitional form 〜よう', meaning: 'Let’s ~ / casual intention', example: { ja: 'そろそろ 帰ろう。', en: 'Let’s head home soon.' } },
  { id: 'n4-24', group: 'Lesson 31', pattern: '〜ようと思っています', meaning: 'I am thinking of doing ~', example: { ja: 'らいねん 日本へ 行こうと思っています。', en: 'I am thinking of going to Japan next year.' } },
  { id: 'n4-25', group: 'Lesson 31', pattern: '〜つもりです', meaning: 'Intend to / plan to ~', example: { ja: 'なつやすみに 国へ 帰るつもりです。', en: 'I intend to return to my country over summer break.' } },
  { id: 'n4-26', group: 'Lesson 31', pattern: '〜予定です', meaning: 'Scheduled / planned to ~', example: { ja: 'かいぎは 3時に はじまる予定です。', en: 'The meeting is scheduled to start at 3.' } },
  { id: 'n4-27', group: 'Lesson 31', pattern: '〜ことにします', meaning: 'Decide to ~', example: { ja: 'まいにち うんどうすることに します。', en: 'I’ll make it a decision to exercise every day.' } },
  { id: 'n4-28', group: 'Lesson 31', pattern: '〜ことにしました', meaning: 'Have decided to ~', example: { ja: 'たばこを やめることにしました。', en: 'I decided to quit smoking.' } },
  // Lesson 32
  { id: 'n4-29', group: 'Lesson 32', pattern: '〜ほうがいいです', meaning: 'It is better to ~ (advice)', example: { ja: 'はやく ねたほうがいいですよ。', en: 'You should go to bed early.' } },
  { id: 'n4-30', group: 'Lesson 32', pattern: '〜ないほうがいいです', meaning: 'It is better not to ~', example: { ja: 'むりを しないほうがいいです。', en: 'You shouldn’t overdo it.' } },
  { id: 'n4-31', group: 'Lesson 32', pattern: '〜でしょう', meaning: 'Probably / right?', example: { ja: 'あしたは あたたかいでしょう。', en: 'Tomorrow will probably be warm.' } },
  { id: 'n4-32', group: 'Lesson 32', pattern: '〜かもしれません', meaning: 'Might / maybe ~', example: { ja: 'ごごから 雨が ふるかもしれません。', en: 'It might rain from the afternoon.' } },
  // Lesson 33
  { id: 'n4-33', group: 'Lesson 33', pattern: 'Passive form 〜られます', meaning: 'Passive voice (~ is done)', example: { ja: 'この 本は せかいじゅうで よまれています。', en: 'This book is read around the world.' } },
  { id: 'n4-34', group: 'Lesson 33', pattern: '〜に 〜られます', meaning: 'Passive action done by someone (に)', example: { ja: '先生に ほめられました。', en: 'I was praised by the teacher.' } },
  { id: 'n4-35', group: 'Lesson 33', pattern: '〜によって 〜られます', meaning: 'Created/discovered by ~', example: { ja: 'でんわは ベルによって はつめいされました。', en: 'The telephone was invented by Bell.' } },
  // Lesson 34
  { id: 'n4-36', group: 'Lesson 34', pattern: '〜とおりに', meaning: 'In the same way as / just as ~', example: { ja: 'わたしが やるとおりに してください。', en: 'Please do it just as I do.' } },
  { id: 'n4-37', group: 'Lesson 34', pattern: '〜たあとで', meaning: 'After doing ~', example: { ja: 'ごはんを たべたあとで、さんぽします。', en: 'After eating, I go for a walk.' } },
  { id: 'n4-38', group: 'Lesson 34', pattern: '〜て〜、〜ないで〜', meaning: 'With ~ / without doing ~', example: { ja: 'さとうを いれないで、コーヒーを のみます。', en: 'I drink coffee without putting sugar in.' } },
  // Lesson 35
  { id: 'n4-39', group: 'Lesson 35', pattern: 'Conditional 〜ば', meaning: 'If ~ (hypothetical conditional)', example: { ja: 'はるに なれば、さくらが さきます。', en: 'When spring comes, cherry blossoms bloom.' } },
  { id: 'n4-40', group: 'Lesson 35', pattern: '〜ば 〜ほど', meaning: 'The more ~, the more ~', example: { ja: 'れんしゅうすれば するほど、じょうずに なります。', en: 'The more you practice, the better you become.' } },
  { id: 'n4-41', group: 'Lesson 35', pattern: '〜なら', meaning: 'If it is ~ / speaking of ~', example: { ja: 'おすしなら、あのおみせが おいしいですよ。', en: 'If it’s sushi you want, that shop is delicious.' } },
  // Lesson 36
  { id: 'n4-42', group: 'Lesson 36', pattern: 'V1〜ように〜V2', meaning: 'Do V2 so that V1 becomes possible', example: { ja: 'わすれないように、メモします。', en: 'I’ll take notes so that I don’t forget.' } },
  { id: 'n4-43', group: 'Lesson 36', pattern: '〜ようになります', meaning: 'Come to be able to / reach a state', example: { ja: '日本語が すこし はなせるようになりました。', en: 'I became able to speak a little Japanese.' } },
  { id: 'n4-44', group: 'Lesson 36', pattern: '〜ようにしています', meaning: 'Make a habit/effort to ~', example: { ja: 'まいにち やさいを たべるように しています。', en: 'I make a habit of eating vegetables daily.' } },
  { id: 'n4-45', group: 'Lesson 36', pattern: '〜ようにしてください', meaning: 'Please make sure to ~', example: { ja: 'おくれないように してください。', en: 'Please make sure not to be late.' } },
  // Lesson 37
  { id: 'n4-46', group: 'Lesson 37', pattern: 'Passive form 〜られます and uses', meaning: 'Direct & adversative passive usage', example: { ja: 'きょうとで むかしの おてらが みられます。', en: 'Old temples can be seen in Kyoto.' } },
  { id: 'n4-47', group: 'Lesson 37', pattern: '〜に 〜を 〜られます', meaning: 'Suffering/possessive passive', example: { ja: 'でんしゃで あしを ふまれました。', en: 'Someone stepped on my foot on the train.' } },
  { id: 'n4-48', group: 'Lesson 37', pattern: '〜によって 〜られます', meaning: 'Historical/creative passive agent', example: { ja: 'この えは ゆうめいな がかに よって かかれました。', en: 'This painting was drawn by a famous artist.' } },
  // Lesson 38
  { id: 'n4-49', group: 'Lesson 38', pattern: '〜で vs から', meaning: 'Material distinction (visible で vs transformed から)', example: { ja: 'ワインは ぶどうから つくられます。', en: 'Wine is made from grapes.' } },
  { id: 'n4-50', group: 'Lesson 38', pattern: '〜のは、〜のが', meaning: 'Nominalizing a verb/clause with の', example: { ja: 'およぐのが すきです。', en: 'I like swimming.' } },
  { id: 'n4-51', group: 'Lesson 38', pattern: '〜のをわすれた', meaning: 'Forgot to do ~', example: { ja: 'かぎを かけるのを わすれました。', en: 'I forgot to lock the door.' } },
  { id: 'n4-52', group: 'Lesson 38', pattern: '〜のをしっていますか', meaning: 'Do you know that ~?', example: { ja: 'たなかさんが けっこんするのを しっていますか。', en: 'Do you know that Tanaka is getting married?' } },
  // Lesson 39
  { id: 'n4-53', group: 'Lesson 39', pattern: 'Vて〜、Nで、', meaning: 'Cause/reason using て-form or noun + で', example: { ja: 'じこで でんしゃが おくれました。', en: 'The train was delayed due to an accident.' } },
  { id: 'n4-54', group: 'Lesson 39', pattern: '〜ので', meaning: 'Because / since (linking cause)', example: { ja: 'ようじが あるので、おさきに しつれいします。', en: 'Since I have an errand, I’ll excuse myself first.' } },
  { id: 'n4-55', group: 'Lesson 39', pattern: '〜とちゅうで', meaning: 'On the way / in the middle of ~', example: { ja: 'かいしゃへ 行く とちゅうで、ともだちに あいました。', en: 'On the way to work, I met a friend.' } },
  // Lesson 40
  { id: 'n4-56', group: 'Lesson 40', pattern: '〜PF か、〜', meaning: 'Embedded question clause', example: { ja: 'いつ にほんへ 来たか、おぼえていますか。', en: 'Do you remember when you came to Japan?' } },
  { id: 'n4-57', group: 'Lesson 40', pattern: '〜かどうか、', meaning: 'Whether or not ~', example: { ja: 'あした ひまかどうか、わかりません。', en: 'I don’t know whether I’ll be free tomorrow.' } },
  { id: 'n4-58', group: 'Lesson 40', pattern: '〜てみる', meaning: 'Try doing ~ (to see what happens)', example: { ja: 'この くつを はいてみます。', en: 'I’ll try on these shoes.' } },
  // Lesson 41
  { id: 'n4-59', group: 'Lesson 41', pattern: '〜いただきます、〜くださいます、〜やります', meaning: 'Humble/honorific/downward giving & receiving', example: { ja: 'ぶちょうが おみやげを くださいました。', en: 'The department manager gave me a souvenir.' } },
  { id: 'n4-60', group: 'Lesson 41', pattern: '〜ていただく、てくださる、てやる', meaning: 'Favor exchange with status nuance', example: { ja: '先生に すいせんじょうを かいていただきました。', en: 'I had the teacher write a recommendation letter.' } },
  { id: 'n4-61', group: 'Lesson 41', pattern: '〜てくださいませんか？', meaning: 'Won’t you please ~?', example: { ja: 'もういちど せつめいしてくださいませんか。', en: 'Won’t you please explain it one more time?' } },
  // Lesson 42
  { id: 'n4-62', group: 'Lesson 42', pattern: '〜ために', meaning: 'For the sake of / in order to ~', example: { ja: 'けっこんの ために お金を ためています。', en: 'I am saving money for marriage.' } },
  { id: 'n4-63', group: 'Lesson 42', pattern: '〜のに〜', meaning: 'Used for / takes ~ (time/money)', example: { ja: 'この じしょは かんじを しらべるのに べんりです。', en: 'This dictionary is useful for looking up kanji.' } },
  { id: 'n4-64', group: 'Lesson 42', pattern: 'Quantifier は・も', meaning: 'Minimum (は) / emphasis on amount (も)', example: { ja: 'えきまで 1時間は かかります。', en: 'It takes at least 1 hour to the station.' } },
  // Lesson 43
  { id: 'n4-65', group: 'Lesson 43', pattern: '〜そうです (looks like / seems like)', meaning: 'Visual appearance / about to happen', example: { ja: 'この ケーキは おいしそうです。', en: 'This cake looks delicious.' } },
  { id: 'n4-66', group: 'Lesson 43', pattern: '〜てきます', meaning: 'Go, do ~, and come back / gradual change', example: { ja: 'ちょっと コーヒーを かってきます。', en: 'I’ll go buy some coffee and come back.' } },
  // Lesson 44
  { id: 'n4-67', group: 'Lesson 44', pattern: '〜すぎます', meaning: 'Too much / excessively ~', example: { ja: 'きのうは のみすぎました。', en: 'I drank too much yesterday.' } },
  { id: 'n4-68', group: 'Lesson 44', pattern: '〜やすいです', meaning: 'Easy to do ~', example: { ja: 'この ペンは かきやすいです。', en: 'This pen is easy to write with.' } },
  { id: 'n4-69', group: 'Lesson 44', pattern: '〜にくいです', meaning: 'Hard / difficult to do ~', example: { ja: 'この くつはとても あるきにくいです。', en: 'These shoes are very hard to walk in.' } },
  { id: 'n4-70', group: 'Lesson 44', pattern: '〜にします・〜Verb', meaning: 'Choose / make something ~', example: { ja: 'ばんごはんは カレーに します。', en: 'I’ll choose curry for dinner.' } },
  // Lesson 45
  { id: 'n4-71', group: 'Lesson 45', pattern: '〜場合は', meaning: 'In the event / case that ~', example: { ja: 'かじの 場合は エレベーターを つかわないでください。', en: 'In case of fire, please do not use the elevator.' } },
  { id: 'n4-72', group: 'Lesson 45', pattern: '〜のに', meaning: 'Even though / despite ~', example: { ja: 'やくそくしたのに、かれは 来ませんでした。', en: 'Even though we promised, he didn’t come.' } },
  // Lesson 46
  { id: 'n4-73', group: 'Lesson 46', pattern: '〜ところです', meaning: 'Just about to do ~', example: { ja: 'いまから ひるごはんを たべるところです。', en: 'I am just about to eat lunch now.' } },
  { id: 'n4-74', group: 'Lesson 46', pattern: '〜たところです', meaning: 'Just finished doing ~', example: { ja: 'さっき うちに 帰ったところです。', en: 'I just got home a moment ago.' } },
  { id: 'n4-75', group: 'Lesson 46', pattern: '〜ているところです', meaning: 'In the middle of doing ~', example: { ja: 'いま しりょうを つくっているところです。', en: 'I am in the middle of making the documents.' } },
  { id: 'n4-76', group: 'Lesson 46', pattern: '〜ばかり', meaning: 'Just did ~ (subjective recency)', example: { ja: 'せんげつ 日本へ 来たばかりです。', en: 'I just came to Japan last month.' } },
  { id: 'n4-77', group: 'Lesson 46', pattern: '〜はず', meaning: 'Expected to / supposed to be ~', example: { ja: 'かれは もう ついたはずです。', en: 'He should have arrived by now.' } },
  // Lesson 47
  { id: 'n4-78', group: 'Lesson 47', pattern: '〜そうです (I heard from ~)', meaning: 'Hearsay (I heard that ~)', example: { ja: 'てんきよほうによると、あしたは さむいそうです。', en: 'According to the forecast, I heard it will be cold tomorrow.' } },
  { id: 'n4-79', group: 'Lesson 47', pattern: '〜ようです (appearance)', meaning: 'It seems / appears that ~ (evidence)', example: { ja: 'だれも いないようです。', en: 'It appears that nobody is here.' } },
  // Lesson 48
  { id: 'n4-80', group: 'Lesson 48', pattern: '〜Causative form 〜させます', meaning: 'Make / let someone do ~', example: { ja: 'こどもに 野菜を たべさせます。', en: 'I make my child eat vegetables.' } },
  { id: 'n4-81', group: 'Lesson 48', pattern: '〜は〜に〜を〜Causative form', meaning: 'Causative sentence structure', example: { ja: 'ぶちょうは わたしに しゅっちょうさせます。', en: 'The manager has me go on a business trip.' } },
  { id: 'n4-82', group: 'Lesson 48', pattern: '〜Causative form ていただけませんか', meaning: 'Could you please let me ~?', example: { ja: 'あした やすませていただけませんか。', en: 'Could you please let me take tomorrow off?' } },
  // Lesson 49
  { id: 'n4-83', group: 'Lesson 49', pattern: 'Honorific verbs', meaning: 'Respectful verbs (いらっしゃいます, etc.)', example: { ja: 'しゃちょうは もう お帰りになりました。', en: 'The company president has already gone home.' } },
  { id: 'n4-84', group: 'Lesson 49', pattern: 'Humble verbs', meaning: 'Modest verbs for own actions', example: { ja: 'おにもつを おもちします。', en: 'I will carry your luggage for you.' } },
  { id: 'n4-85', group: 'Lesson 49', pattern: 'Polite verbs', meaning: 'Teineigo / polite expressions', example: { ja: 'お名前を おっしゃってください。', en: 'Please state your name.' } },
  // Lesson 50
  { id: 'n4-86', group: 'Lesson 50', pattern: 'Humble expressions', meaning: 'Kenjougo (お〜します, まいります, etc.)', example: { ja: 'あした そちらへ まいります。', en: 'I will come to your office tomorrow.' } },
  { id: 'n4-87', group: 'Lesson 50', pattern: 'Humble verbs', meaning: 'Special humble verbs (いたします, ぞんじます)', example: { ja: 'わたしが ごあんないいたします。', en: 'I will guide you.' } },
  { id: 'n4-88', group: 'Lesson 50', pattern: 'Polite verbs', meaning: 'Formal polite usage (ございます, etc.)', example: { ja: 'きょうは ほんとうに ありがとうございます。', en: 'Thank you very much for today.' } },
];

export const N3_GRAMMAR_PATTERNS: GrammarPatternItem[] = [
  // 1. Time, sequence and changes (1-25)
  { id: 'n3-1', group: '1. Time, sequence and changes', pattern: '〜たばかり', meaning: 'Just did something', example: { ja: 'さっき 昼ごはんを 食べたばかりです。', en: 'I just ate lunch a moment ago.' } },
  { id: 'n3-2', group: '1. Time, sequence and changes', pattern: '〜たところ', meaning: 'Just finished doing', example: { ja: 'いま 駅に 着いたところです。', en: 'I just arrived at the station right now.' } },
  { id: 'n3-3', group: '1. Time, sequence and changes', pattern: '〜たとたん（に）', meaning: 'The moment something happened', example: { ja: '窓を 開けたとたんに、風が 入ってきた。', en: 'The moment I opened the window, wind blew in.' } },
  { id: 'n3-4', group: '1. Time, sequence and changes', pattern: '〜最中に（さいちゅうに）', meaning: 'In the middle of', example: { ja: '会議の 最中に 電話が 鳴った。', en: 'The phone rang in the middle of the meeting.' } },
  { id: 'n3-5', group: '1. Time, sequence and changes', pattern: '〜うちに', meaning: 'While; before a situation changes', example: { ja: '温かいうちに 食べてください。', en: 'Please eat it while it is still warm.' } },
  { id: 'n3-6', group: '1. Time, sequence and changes', pattern: '〜ないうちに', meaning: 'Before something happens', example: { ja: '雨が 降らないうちに 家へ 帰ろう。', en: 'Let’s go home before it rains.' } },
  { id: 'n3-7', group: '1. Time, sequence and changes', pattern: '〜間（あいだ）', meaning: 'During; while', example: { ja: '夏休みの 間、ずっと バイトしていた。', en: 'During summer break, I worked part-time the whole time.' } },
  { id: 'n3-8', group: '1. Time, sequence and changes', pattern: '〜間に（あいだに）', meaning: 'During a period; at some point while', example: { ja: '寝ている 間に 雨が やんだ。', en: 'While I was sleeping, the rain stopped.' } },
  { id: 'n3-9', group: '1. Time, sequence and changes', pattern: '〜たびに', meaning: 'Every time', example: { ja: 'この 写真を 見るたびに、昔を 思い出す。', en: 'Every time I see this photo, I remember the old days.' } },
  { id: 'n3-10', group: '1. Time, sequence and changes', pattern: '〜次第（しだい）', meaning: 'As soon as', example: { ja: '準備が でき次第、出発します。', en: 'We will depart as soon as preparations are ready.' } },
  { id: 'n3-11', group: '1. Time, sequence and changes', pattern: '〜つつ', meaning: 'While doing; although', example: { ja: '体に 悪いと 知りつつ、甘い物を 食べてしまう。', en: 'Although I know it’s bad for me, I eat sweets.' } },
  { id: 'n3-12', group: '1. Time, sequence and changes', pattern: '〜つつある', meaning: 'Be in the process of', example: { ja: '町の 様子が 少しずつ 変わりつつある。', en: 'The appearance of the town is gradually changing.' } },
  { id: 'n3-13', group: '1. Time, sequence and changes', pattern: '〜て以来（いらい）', meaning: 'Ever since', example: { ja: '日本に 来て以来、一度も 帰っていない。', en: 'Ever since coming to Japan, I haven’t returned once.' } },
  { id: 'n3-14', group: '1. Time, sequence and changes', pattern: '〜てからでないと', meaning: 'Unless; not until', example: { ja: 'よく 考えてからでないと、返事が できない。', en: 'I cannot reply until after I think carefully.' } },
  { id: 'n3-15', group: '1. Time, sequence and changes', pattern: '〜て初めて（はじめて）', meaning: 'Only after doing', example: { ja: '病気になって 初めて 健康の 大切さが わかった。', en: 'Only after getting sick did I realize the importance of health.' } },
  { id: 'n3-16', group: '1. Time, sequence and changes', pattern: '〜ていく', meaning: 'Gradually change from now onward', example: { ja: 'これから もっと 寒くなっていきます。', en: 'It will gradually get colder from now on.' } },
  { id: 'n3-17', group: '1. Time, sequence and changes', pattern: '〜てくる', meaning: 'Change up to the present', example: { ja: '最近、日本語が わかるようになってきた。', en: 'Recently, I have come to understand Japanese.' } },
  { id: 'n3-18', group: '1. Time, sequence and changes', pattern: '〜始める（はじめる）', meaning: 'Start doing', example: { ja: '午後から 雪が 降り始めました。', en: 'It started snowing from the afternoon.' } },
  { id: 'n3-19', group: '1. Time, sequence and changes', pattern: '〜出す（だす）', meaning: 'Suddenly start doing', example: { ja: '赤ちゃんが 急に 泣き出した。', en: 'The baby suddenly started crying.' } },
  { id: 'n3-20', group: '1. Time, sequence and changes', pattern: '〜続ける（つづける）', meaning: 'Continue doing', example: { ja: '毎日 漢字を 練習し続けています。', en: 'I keep practicing kanji every day.' } },
  { id: 'n3-21', group: '1. Time, sequence and changes', pattern: '〜終わる（おわる）', meaning: 'Finish doing', example: { ja: 'やっと この 本を 読み終わった。', en: 'I finally finished reading this book.' } },
  { id: 'n3-22', group: '1. Time, sequence and changes', pattern: '〜きる', meaning: 'Do completely; finish', example: { ja: '42キロを 走りきった。', en: 'I ran the full 42 kilometers completely.' } },
  { id: 'n3-23', group: '1. Time, sequence and changes', pattern: '〜きれない', meaning: 'Cannot finish completely', example: { ja: '多すぎて、一人では 食べきれない。', en: 'There is too much to finish eating alone.' } },
  { id: 'n3-24', group: '1. Time, sequence and changes', pattern: '〜かける', meaning: 'Start doing; be halfway through', example: { ja: '読みかけの 本が 机に ある。', en: 'A half-read book is on the desk.' } },
  { id: 'n3-25', group: '1. Time, sequence and changes', pattern: '〜っぱなし', meaning: 'Leave something as it is; keep doing', example: { ja: '電気を つけっぱなしに しないでください。', en: 'Please don’t leave the lights on.' } },

  // 2. Decisions, intentions and actions (26-50)
  { id: 'n3-26', group: '2. Decisions, intentions and actions', pattern: '〜ようになる', meaning: 'Come to; become able to', example: { ja: '漢字が 読めるようになりました。', en: 'I became able to read kanji.' } },
  { id: 'n3-27', group: '2. Decisions, intentions and actions', pattern: '〜ようにする', meaning: 'Make an effort to; try to', example: { ja: '毎日 早く 寝るようにしています。', en: 'I try to go to bed early every day.' } },
  { id: 'n3-28', group: '2. Decisions, intentions and actions', pattern: '〜ことになる', meaning: 'It has been decided; it turns out', example: { ja: '来月 大阪へ 転勤することに なった。', en: 'It was decided that I’ll transfer to Osaka next month.' } },
  { id: 'n3-29', group: '2. Decisions, intentions and actions', pattern: '〜ことにする', meaning: 'Decide to do', example: { ja: '明日から 走ることに します。', en: 'I’ve decided to start running tomorrow.' } },
  { id: 'n3-30', group: '2. Decisions, intentions and actions', pattern: '〜ことになっている', meaning: 'It is a rule; it has been arranged', example: { ja: 'ここでは 靴を 脱ぐことに なっています。', en: 'The rule here is to take off your shoes.' } },
  { id: 'n3-31', group: '2. Decisions, intentions and actions', pattern: '〜ことにしている', meaning: 'Make it a personal rule', example: { ja: '寝る前に 必ず 日記を 書くことにしている。', en: 'I make it a rule to always write a diary before bed.' } },
  { id: 'n3-32', group: '2. Decisions, intentions and actions', pattern: '〜ことがある', meaning: 'Sometimes; there are occasions when', example: { ja: 'たまに 電車が 遅れることが ある。', en: 'Sometimes the train is delayed.' } },
  { id: 'n3-33', group: '2. Decisions, intentions and actions', pattern: '〜ことはない', meaning: 'There is no need to', example: { ja: 'そんなに 心配することは ないよ。', en: 'There is no need to worry that much.' } },
  { id: 'n3-34', group: '2. Decisions, intentions and actions', pattern: '〜ために', meaning: 'In order to; for the purpose of', example: { ja: '合格する ために 毎日 勉強している。', en: 'I study every day in order to pass.' } },
  { id: 'n3-35', group: '2. Decisions, intentions and actions', pattern: '〜ように', meaning: 'So that; in such a way that', example: { ja: '後ろの 人にも 聞こえるように 大きく 話した。', en: 'I spoke loudly so that people in the back could hear.' } },
  { id: 'n3-36', group: '2. Decisions, intentions and actions', pattern: '〜ないで', meaning: 'Without doing', example: { ja: '傘を 持たないで 出かけてしまった。', en: 'I went out without taking an umbrella.' } },
  { id: 'n3-37', group: '2. Decisions, intentions and actions', pattern: '〜ずに', meaning: 'Without doing', example: { ja: '朝ごはんを 食べずに 会社へ 行った。', en: 'I went to work without eating breakfast.' } },
  { id: 'n3-38', group: '2. Decisions, intentions and actions', pattern: '〜ず', meaning: 'Without doing (formal/written)', example: { ja: '何も 言わず、彼は 部屋を 出た。', en: 'Without saying anything, he left the room.' } },
  { id: 'n3-39', group: '2. Decisions, intentions and actions', pattern: '〜ても', meaning: 'Even if; even though', example: { ja: '雨が 降っても、試合は 行います。', en: 'Even if it rains, the match will be held.' } },
  { id: 'n3-40', group: '2. Decisions, intentions and actions', pattern: '〜てもかまわない', meaning: 'It doesn’t matter if; may do', example: { ja: '鉛筆で 書いても かまいません。', en: 'It doesn’t matter if you write in pencil.' } },
  { id: 'n3-41', group: '2. Decisions, intentions and actions', pattern: '〜ないことには', meaning: 'Unless; if not', example: { ja: 'やってみないことには、できるか わからない。', en: 'Unless you try, you won’t know if you can do it.' } },
  { id: 'n3-42', group: '2. Decisions, intentions and actions', pattern: '〜さえ〜ば', meaning: 'If only; as long as', example: { ja: '時間さえ あれば、手伝います。', en: 'As long as I have time, I will help.' } },
  { id: 'n3-43', group: '2. Decisions, intentions and actions', pattern: '〜ば〜ほど', meaning: 'The more…the more', example: { ja: '聞けば 聞くほど 面白くなる。', en: 'The more I listen, the more interesting it gets.' } },
  { id: 'n3-44', group: '2. Decisions, intentions and actions', pattern: '〜としたら', meaning: 'If we assume; supposing', example: { ja: 'もし 宝くじが 当たったとしたら、何を 買う？', en: 'Supposing you won the lottery, what would you buy?' } },
  { id: 'n3-45', group: '2. Decisions, intentions and actions', pattern: '〜とすれば', meaning: 'If that is the case', example: { ja: '彼の 話が 本当だとすれば、大変な ことだ。', en: 'If his story is true, it’s a serious matter.' } },
  { id: 'n3-46', group: '2. Decisions, intentions and actions', pattern: '〜とすると', meaning: 'Assuming that; if so', example: { ja: '5時に 出るとすると、6時に 着く。', en: 'Assuming we leave at 5, we’ll arrive at 6.' } },
  { id: 'n3-47', group: '2. Decisions, intentions and actions', pattern: '〜たら', meaning: 'If; when; after', example: { ja: '家に 着いたら、電話してね。', en: 'Call me when you get home.' } },
  { id: 'n3-48', group: '2. Decisions, intentions and actions', pattern: '〜なら', meaning: 'If; in the case of', example: { ja: '京都へ 行くなら、秋が おすすめです。', en: 'If you go to Kyoto, autumn is recommended.' } },
  { id: 'n3-49', group: '2. Decisions, intentions and actions', pattern: '〜ても〜なくても', meaning: 'Whether or not', example: { ja: '行っても 行かなくても、連絡してください。', en: 'Whether you go or not, please contact me.' } },
  { id: 'n3-50', group: '2. Decisions, intentions and actions', pattern: '〜つもりで', meaning: 'With the intention of; as if', example: { ja: '最後だ という つもりで 頑張った。', en: 'I tried hard as if it were my last chance.' } },

  // 3. Reasons, causes and relationships (51-75)
  { id: 'n3-51', group: '3. Reasons, causes and relationships', pattern: '〜おかげで', meaning: 'Thanks to', example: { ja: '先生の おかげで 合格できました。', en: 'Thanks to my teacher, I was able to pass.' } },
  { id: 'n3-52', group: '3. Reasons, causes and relationships', pattern: '〜せいで', meaning: 'Because of; due to (negative result)', example: { ja: '寝不足の せいで 頭が 痛い。', en: 'My head hurts because of lack of sleep.' } },
  { id: 'n3-53', group: '3. Reasons, causes and relationships', pattern: '〜あまり（に）', meaning: 'So much that; because of excess', example: { ja: '緊張の あまり、言葉が 出なかった。', en: 'Out of excessive nervousness, I couldn’t speak.' } },
  { id: 'n3-54', group: '3. Reasons, causes and relationships', pattern: '〜ことから', meaning: 'From the fact that; because', example: { ja: '道が 濡れている ことから、夜に 雨が 降ったと わかる。', en: 'From the wet road, we can tell it rained at night.' } },
  { id: 'n3-55', group: '3. Reasons, causes and relationships', pattern: '〜によって', meaning: 'By; through; depending on; due to', example: { ja: '国に よって 文化が 違う。', en: 'Culture differs depending on the country.' } },
  { id: 'n3-56', group: '3. Reasons, causes and relationships', pattern: '〜によると', meaning: 'According to', example: { ja: 'ニュースによると、台風が 来るそうだ。', en: 'According to the news, a typhoon is coming.' } },
  { id: 'n3-57', group: '3. Reasons, causes and relationships', pattern: '〜によれば', meaning: 'According to', example: { ja: '調査に よれば、利用者が 増えている。', en: 'According to the survey, users are increasing.' } },
  { id: 'n3-58', group: '3. Reasons, causes and relationships', pattern: '〜に基づいて（もとづいて）', meaning: 'Based on', example: { ja: '事実に 基づいて 判断します。', en: 'We will judge based on the facts.' } },
  { id: 'n3-59', group: '3. Reasons, causes and relationships', pattern: '〜に関して（かんして）', meaning: 'Regarding; concerning', example: { ja: 'この 件に 関して 質問が ありますか。', en: 'Do you have any questions regarding this matter?' } },
  { id: 'n3-60', group: '3. Reasons, causes and relationships', pattern: '〜に関する', meaning: 'Related to; concerning', example: { ja: '環境問題に 関する 本を 読んだ。', en: 'I read a book concerning environmental issues.' } },
  { id: 'n3-61', group: '3. Reasons, causes and relationships', pattern: '〜について', meaning: 'About; concerning', example: { ja: '日本の 歴史に ついて 調べています。', en: 'I am researching about Japanese history.' } },
  { id: 'n3-62', group: '3. Reasons, causes and relationships', pattern: '〜に対して（たいして）', meaning: 'Toward; in contrast to', example: { ja: 'お客様に 対して 丁寧に 話す。', en: 'Speak politely toward customers.' } },
  { id: 'n3-63', group: '3. Reasons, causes and relationships', pattern: '〜にとって', meaning: 'From the viewpoint of; for', example: { ja: '私に とって 家族が 一番 大切だ。', en: 'For me, family is the most important.' } },
  { id: 'n3-64', group: '3. Reasons, causes and relationships', pattern: '〜として', meaning: 'As; in the role of', example: { ja: '留学生と して 東京に 住んでいます。', en: 'I live in Tokyo as an exchange student.' } },
  { id: 'n3-65', group: '3. Reasons, causes and relationships', pattern: '〜とともに', meaning: 'Together with; along with', example: { ja: '家族と ともに 正月を 過ごす。', en: 'I spend New Year’s together with my family.' } },
  { id: 'n3-66', group: '3. Reasons, causes and relationships', pattern: '〜に伴って（ともなって）', meaning: 'Along with; accompanied by', example: { ja: '人口の 増加に 伴って、ごみも 増えた。', en: 'Along with population growth, trash also increased.' } },
  { id: 'n3-67', group: '3. Reasons, causes and relationships', pattern: '〜に従って（したがって）', meaning: 'In accordance with; as', example: { ja: '指示に 従って 行動してください。', en: 'Please act in accordance with the instructions.' } },
  { id: 'n3-68', group: '3. Reasons, causes and relationships', pattern: '〜につれて', meaning: 'As; in proportion to', example: { ja: '年を とるに つれて、体力が 落ちる。', en: 'As one grows older, stamina declines.' } },
  { id: 'n3-69', group: '3. Reasons, causes and relationships', pattern: '〜に応じて（おうじて）', meaning: 'According to; depending on', example: { ja: '能力に 応じて 給料が 決まる。', en: 'Salary is decided according to ability.' } },
  { id: 'n3-70', group: '3. Reasons, causes and relationships', pattern: '〜に比べて（くらべて）', meaning: 'Compared with', example: { ja: '去年に 比べて、今年は 暑い。', en: 'Compared with last year, this year is hot.' } },
  { id: 'n3-71', group: '3. Reasons, causes and relationships', pattern: '〜にしては', meaning: 'Considering; for', example: { ja: '初めてにしては 上手に できた。', en: 'For a first time, you did well.' } },
  { id: 'n3-72', group: '3. Reasons, causes and relationships', pattern: '〜にしても', meaning: 'Even if; even though', example: { ja: '冗談にしても、それは 言いすぎだ。', en: 'Even if it’s a joke, that’s going too far.' } },
  { id: 'n3-73', group: '3. Reasons, causes and relationships', pattern: '〜に代わって（かわって）', meaning: 'On behalf of; instead of', example: { ja: '部長に 代わって 私が 出席します。', en: 'I will attend on behalf of the manager.' } },
  { id: 'n3-74', group: '3. Reasons, causes and relationships', pattern: '〜代わりに（かわりに）', meaning: 'Instead of; in exchange for', example: { ja: 'コーヒーの 代わりに お茶を 飲んだ。', en: 'I drank tea instead of coffee.' } },
  { id: 'n3-75', group: '3. Reasons, causes and relationships', pattern: '〜をはじめ（として）', meaning: 'Starting with; including', example: { ja: '社長を はじめ、全員が 参加した。', en: 'Everyone attended, starting with the president.' } },

  // 4. Comparison, contrast and degree (76-100)
  { id: 'n3-76', group: '4. Comparison, contrast and degree', pattern: '〜ほど', meaning: 'To the extent that; about', example: { ja: '泣きたいほど 嬉しかった。', en: 'I was so happy I wanted to cry.' } },
  { id: 'n3-77', group: '4. Comparison, contrast and degree', pattern: '〜くらい／ぐらい', meaning: 'Approximately; to the extent of', example: { ja: '10分ぐらい 待ってください。', en: 'Please wait about 10 minutes.' } },
  { id: 'n3-78', group: '4. Comparison, contrast and degree', pattern: '〜ほど〜ない', meaning: 'Not as…as', example: { ja: '東京ほど 人が 多くない。', en: 'There aren’t as many people as in Tokyo.' } },
  { id: 'n3-79', group: '4. Comparison, contrast and degree', pattern: '〜ばかり', meaning: 'Only; nothing but', example: { ja: '彼は 文句ばかり 言っている。', en: 'He does nothing but complain.' } },
  { id: 'n3-80', group: '4. Comparison, contrast and degree', pattern: '〜ばかりでなく', meaning: 'Not only…but also', example: { ja: '英語ばかりでなく、日本語も 話せる。', en: 'He speaks not only English, but also Japanese.' } },
  { id: 'n3-81', group: '4. Comparison, contrast and degree', pattern: '〜ばかりに', meaning: 'Just because; simply because', example: { ja: 'お金が ないばかりに、旅行を あきらめた。', en: 'Simply because I had no money, I gave up the trip.' } },
  { id: 'n3-82', group: '4. Comparison, contrast and degree', pattern: '〜だけでなく', meaning: 'Not only…but also', example: { ja: '見た目だけでなく、味も 素晴らしい。', en: 'Not only the look, the taste is wonderful too.' } },
  { id: 'n3-83', group: '4. Comparison, contrast and degree', pattern: '〜さえ', meaning: 'Even', example: { ja: '子どもでさえ 分かる 問題だ。', en: 'It’s a problem that even a child understands.' } },
  { id: 'n3-84', group: '4. Comparison, contrast and degree', pattern: '〜すら', meaning: 'Even (stronger/literary)', example: { ja: '忙しくて 寝る 時間すら ない。', en: 'I’m so busy I don’t even have time to sleep.' } },
  { id: 'n3-85', group: '4. Comparison, contrast and degree', pattern: '〜こそ', meaning: 'Precisely; exactly; emphasis', example: { ja: '今年こそ 合格したい。', en: 'This year for sure, I want to pass.' } },
  { id: 'n3-86', group: '4. Comparison, contrast and degree', pattern: '〜どころか', meaning: 'Far from; let alone', example: { ja: '漢字どころか、ひらがなも 読めない。', en: 'Far from kanji, he can’t even read hiragana.' } },
  { id: 'n3-87', group: '4. Comparison, contrast and degree', pattern: '〜というより', meaning: 'Rather than saying', example: { ja: '寒いというより、痛い くらいだ。', en: 'Rather than cold, it’s almost painful.' } },
  { id: 'n3-88', group: '4. Comparison, contrast and degree', pattern: '〜反面（はんめん）', meaning: 'On the other hand; the opposite side', example: { ja: '便利な 反面、危険も ある。', en: 'While convenient, on the other hand there are risks.' } },
  { id: 'n3-89', group: '4. Comparison, contrast and degree', pattern: '〜一方で（いっぽうで）', meaning: 'On the other hand; while', example: { ja: '都会は 賑やかな 一方で、家賃が 高い。', en: 'The city is lively, while on the other hand rent is high.' } },
  { id: 'n3-90', group: '4. Comparison, contrast and degree', pattern: '〜くせに', meaning: 'Even though; despite', example: { ja: '知らないくせに、何でも 知っている ふりをする。', en: 'Even though he doesn’t know, he pretends to know everything.' } },
  { id: 'n3-91', group: '4. Comparison, contrast and degree', pattern: '〜一方だ（いっぽうだ）', meaning: 'Keep becoming; continue to', example: { ja: '物価は 上がる 一方だ。', en: 'Prices just keep going up.' } },
  { id: 'n3-92', group: '4. Comparison, contrast and degree', pattern: '〜とても〜ない', meaning: 'Cannot possibly', example: { ja: 'そんな 重い 荷物は とても 持てない。', en: 'I cannot possibly carry such heavy luggage.' } },
  { id: 'n3-93', group: '4. Comparison, contrast and degree', pattern: '〜なかなか〜ない', meaning: 'Not easily; hardly', example: { ja: '電車が なかなか 来ない。', en: 'The train is taking forever to come.' } },
  { id: 'n3-94', group: '4. Comparison, contrast and degree', pattern: '〜あまり〜ない', meaning: 'Not very; not much', example: { ja: '最近は あまり テレビを 見ない。', en: 'I don’t watch TV much lately.' } },
  { id: 'n3-95', group: '4. Comparison, contrast and degree', pattern: '〜全く〜ない（まったく）', meaning: 'Not at all', example: { ja: '彼の 意味が 全く わからない。', en: 'I don’t understand his meaning at all.' } },
  { id: 'n3-96', group: '4. Comparison, contrast and degree', pattern: '〜に限る（かぎる）', meaning: 'Nothing is better than; best to', example: { ja: '暑い 日は 冷たい ビールに 限る。', en: 'On a hot day, nothing beats a cold beer.' } },
  { id: 'n3-97', group: '4. Comparison, contrast and degree', pattern: '〜に限って（かぎって）', meaning: 'Just when; of all people/things', example: { ja: '傘を 忘れた 日に 限って 雨が 降る。', en: 'Just on the day I forget my umbrella, it rains.' } },
  { id: 'n3-98', group: '4. Comparison, contrast and degree', pattern: '〜に限らず（かぎらず）', meaning: 'Not limited to', example: { ja: 'この 映画は 子どもに限らず、大人も 楽しめる。', en: 'Not limited to kids, adults can enjoy this movie too.' } },
  { id: 'n3-99', group: '4. Comparison, contrast and degree', pattern: '〜を問わず（とわず）', meaning: 'Regardless of', example: { ja: '経験の 有無を 問わず 応募できます。', en: 'You can apply regardless of experience.' } },
  { id: 'n3-100', group: '4. Comparison, contrast and degree', pattern: '〜にかかわらず', meaning: 'Regardless of; irrespective of', example: { ja: '天候に かかわらず、イベントを 実施します。', en: 'The event will be held regardless of the weather.' } },

  // 5. Appearance, judgement and possibility (101-120)
  { id: 'n3-101', group: '5. Appearance, judgement and possibility', pattern: '〜のような', meaning: 'Like; such as (before a noun)', example: { ja: '天使の ような 笑顔だ。', en: 'It is a smile like an angel’s.' } },
  { id: 'n3-102', group: '5. Appearance, judgement and possibility', pattern: '〜のように', meaning: 'Like; in the same way', example: { ja: '鳥の ように 空を 飛びたい。', en: 'I want to fly in the sky like a bird.' } },
  { id: 'n3-103', group: '5. Appearance, judgement and possibility', pattern: '〜みたいだ', meaning: 'Looks like; seems like', example: { ja: '雨が 降りそうだ。外が 暗いみたいだ。', en: 'It seems like it’s dark outside.' } },
  { id: 'n3-104', group: '5. Appearance, judgement and possibility', pattern: '〜らしい', meaning: 'Apparently; seems; typical of', example: { ja: '彼は 昨日 休んだらしい。', en: 'Apparently he took yesterday off.' } },
  { id: 'n3-105', group: '5. Appearance, judgement and possibility', pattern: '〜そうだ（伝聞）', meaning: 'I heard that; apparently', example: { ja: '来週 テストが あるそうだ。', en: 'I heard there is a test next week.' } },
  { id: 'n3-106', group: '5. Appearance, judgement and possibility', pattern: '〜ようだ', meaning: 'It seems; appears to be', example: { ja: '風邪を ひいたようだ。', en: 'It seems I caught a cold.' } },
  { id: 'n3-107', group: '5. Appearance, judgement and possibility', pattern: '〜に違いない（ちがいない）', meaning: 'Must be; there is no doubt', example: { ja: '犯人は 彼に 違いない。', en: 'The culprit must be him.' } },
  { id: 'n3-108', group: '5. Appearance, judgement and possibility', pattern: '〜はずだ', meaning: 'Should; expected to', example: { ja: '鍵は 机の 上に あるはずだ。', en: 'The key should be on the desk.' } },
  { id: 'n3-109', group: '5. Appearance, judgement and possibility', pattern: '〜はずがない', meaning: 'There is no way', example: { ja: 'そんな ことが あるはずがない。', en: 'There is no way such a thing could happen.' } },
  { id: 'n3-110', group: '5. Appearance, judgement and possibility', pattern: '〜わけだ', meaning: 'No wonder; that explains why', example: { ja: '日本に 10年 住んでいたなら、上手な わけだ。', en: 'If you lived in Japan for 10 years, no wonder you’re good.' } },
  { id: 'n3-111', group: '5. Appearance, judgement and possibility', pattern: '〜わけではない', meaning: 'It doesn’t mean that', example: { ja: '嫌いな わけでは ないが、今は 食べたくない。', en: 'It’s not that I dislike it, I just don’t want to eat now.' } },
  { id: 'n3-112', group: '5. Appearance, judgement and possibility', pattern: '〜わけがない', meaning: 'There is no way; impossible', example: { ja: '練習せずに 勝てる わけがない。', en: 'There is no way you can win without practicing.' } },
  { id: 'n3-113', group: '5. Appearance, judgement and possibility', pattern: '〜わけにはいかない', meaning: 'Cannot; must not (due to circumstances)', example: { ja: '約束したから、休む わけにはいかない。', en: 'Since I promised, I cannot take the day off.' } },
  { id: 'n3-114', group: '5. Appearance, judgement and possibility', pattern: '〜ということだ', meaning: 'It means that; I hear that', example: { ja: 'つまり、明日は 中止という ことだ。', en: 'In short, it means tomorrow is cancelled.' } },
  { id: 'n3-115', group: '5. Appearance, judgement and possibility', pattern: '〜と言われている（いわれている）', meaning: 'It is said that', example: { ja: '緑茶は 体に いいと 言われている。', en: 'It is said that green tea is good for the body.' } },
  { id: 'n3-116', group: '5. Appearance, judgement and possibility', pattern: '〜どうやら', meaning: 'Apparently; it seems', example: { ja: 'どうやら 道に 迷ったようだ。', en: 'Apparently we seem to have lost our way.' } },
  { id: 'n3-117', group: '5. Appearance, judgement and possibility', pattern: '〜おそらく', meaning: 'Probably; most likely', example: { ja: 'おそらく 彼は もう 帰っただろう。', en: 'He has probably already gone home.' } },
  { id: 'n3-118', group: '5. Appearance, judgement and possibility', pattern: '〜まさか', meaning: 'Surely not; no way', example: { ja: 'まさか 自分が 選ばれるとは 思わなかった。', en: 'I never imagined I’d actually be chosen.' } },
  { id: 'n3-119', group: '5. Appearance, judgement and possibility', pattern: '〜いったい（一体）', meaning: 'What on earth; who in the world', example: { ja: 'いったい 何が あったんですか。', en: 'What on earth happened?' } },
  { id: 'n3-120', group: '5. Appearance, judgement and possibility', pattern: '〜というより', meaning: 'Rather than; more accurately', example: { ja: '彼は 友達というより、家族のような 存在だ。', en: 'Rather than a friend, he’s more like family.' } },

  // 6. Habits, tendencies and special expressions (121-125)
  { id: 'n3-121', group: '6. Habits, tendencies and special expressions', pattern: '〜がち', meaning: 'Tend to; be prone to', example: { ja: '冬は 風邪を ひきがちだ。', en: 'People tend to catch colds in winter.' } },
  { id: 'n3-122', group: '6. Habits, tendencies and special expressions', pattern: '〜っぽい', meaning: '-ish; tends to; has the quality of', example: { ja: '彼は すぐ 怒るから 子どもっぽい。', en: 'He gets mad easily, so he’s childish.' } },
  { id: 'n3-123', group: '6. Habits, tendencies and special expressions', pattern: '〜ぎみ', meaning: 'Slightly; a little; showing signs of', example: { ja: '最近 少し 太りぎみだ。', en: 'I’ve been gaining a little weight lately.' } },
  { id: 'n3-124', group: '6. Habits, tendencies and special expressions', pattern: '〜げ', meaning: 'Appearing; looking (as if)', example: { ja: '彼女は 寂しげな 表情を していた。', en: 'She had a lonely-looking expression.' } },
  { id: 'n3-125', group: '6. Habits, tendencies and special expressions', pattern: '〜ふりをする', meaning: 'Pretend to; act as if', example: { ja: '知らない ふりを していた。', en: 'He was pretending not to know.' } },
];
