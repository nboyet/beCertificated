import { playChessMove } from './evaluate-chess-move.use-case';

type Bilingual = readonly [fr: string, en: string];

type Line = {
  id: string;
  title: Bilingual;
  goal: Bilingual;
  setup: string;
  steps: readonly {
    move: string;
    prompt: Bilingual;
    why: Bilingual;
    reply?: readonly [move: string, ...text: Bilingual];
  }[];
  recap: readonly [Bilingual, Bilingual, Bilingual];
};

// Moves cross-checked on 2026-12-28 with the Lichess masters database and cloud engine; see docs/13_echecs.md.
const lines: readonly Line[] = [
  {
    id: 'london-setup',
    title: [
      'Londres : sortir le fou avant les pions',
      'London: bishop before pawns',
    ],
    goal: [
      'Installer le Londres dans le bon ordre, puis mettre le roi à l’abri.',
      'Build the London in the right order, then tuck the king away.',
    ],
    setup: '',
    steps: [
      {
        move: 'd2d4',
        prompt: [
          'Comment prendre de l’espace au centre ?',
          'How can you claim space in the center?',
        ],
        why: [
          'Le pion dame avance de deux cases : il occupe le centre et ouvre la diagonale du fou voisin, la pièce vedette du Londres.',
          'The queen pawn advances two squares: it occupies the center and opens the diagonal of the bishop beside it, the star of the London.',
        ],
        reply: [
          'd7d5',
          'Les Noirs prennent leur part du centre avec le pion d’en face.',
          'Black claims a share of the center with the opposite pawn.',
        ],
      },
      {
        move: 'c1f4',
        prompt: [
          'Quelle pièce doit sortir avant que sa diagonale se ferme ?',
          'Which piece must come out before its diagonal closes?',
        ],
        why: [
          'Le fou côté dame sort tout de suite. Si le pion roi avançait d’abord d’une case, ce fou resterait enfermé derrière lui.',
          'The queenside bishop comes out at once. If the king pawn moved one square first, this bishop would be locked in behind it.',
        ],
        reply: [
          'g8f6',
          'Le cavalier noir se développe et surveille le centre.',
          'The black knight develops and watches the center.',
        ],
      },
      {
        move: 'e2e3',
        prompt: [
          'Le fou est dehors : comment soutenir le pion central ?',
          'The bishop is out: how can you support the central pawn?',
        ],
        why: [
          'Le pion roi avance d’une case. Il défend le pion central et le fou avancé, et libère l’autre fou.',
          'The king pawn advances one square. It defends the central pawn and the advanced bishop, and frees the other bishop.',
        ],
        reply: [
          'e7e6',
          'Les Noirs consolident leur centre et ouvrent la diagonale de leur fou côté roi.',
          'Black supports the center and opens the diagonal of the kingside bishop.',
        ],
      },
      {
        move: 'g1f3',
        prompt: [
          'Quel cavalier préparer pour roquer bientôt ?',
          'Which knight should move to prepare castling?',
        ],
        why: [
          'Le cavalier côté roi rejoint sa meilleure case : il contrôle le centre et dégage le chemin du roque.',
          'The kingside knight reaches its best square: it controls the center and clears the way for castling.',
        ],
        reply: [
          'c7c5',
          'Les Noirs attaquent notre pion central par le côté : c’est leur plan principal contre le Londres.',
          'Black attacks our central pawn from the side: this is the main plan against the London.',
        ],
      },
      {
        move: 'c2c3',
        prompt: [
          'Notre pion central est attaqué : comment le soutenir par un pion ?',
          'Our central pawn is attacked: how can a pawn support it?',
        ],
        why: [
          'Le pion du fou dame avance d’une case. Les pions forment maintenant une pyramide : si les Noirs prennent au centre, un pion peut reprendre.',
          'The queen bishop pawn advances one square. The pawns now form a pyramid: if Black captures in the center, a pawn can recapture.',
        ],
        reply: [
          'b8c6',
          'Un deuxième attaquant vise notre pion central.',
          'A second attacker targets our central pawn.',
        ],
      },
      {
        move: 'b1d2',
        prompt: [
          'Le pion du fou dame occupe la case habituelle du cavalier : où le développer ?',
          'A pawn took the queenside knight’s usual square: where should it go?',
        ],
        why: [
          'Le cavalier côté dame se place devant la dame. Il protège l’autre cavalier et soutiendra une poussée du pion roi. C’est le coup le plus joué ici par les maîtres.',
          'The queenside knight goes in front of the queen. It protects the other knight and will support a king-pawn push. This is the masters’ most common move here.',
        ],
        reply: [
          'f8d6',
          'Le fou noir s’oppose au nôtre et propose l’échange.',
          'The black bishop opposes ours and offers a trade.',
        ],
      },
      {
        move: 'f4g3',
        prompt: [
          'Notre fou est attaqué : comment le garder sans abîmer nos pions ?',
          'Our bishop is attacked: how can you keep it without damaging our pawns?',
        ],
        why: [
          'Le fou recule d’une case sur sa diagonale. Si les Noirs prennent, le pion de la tour reprend et ouvre la colonne vers leur roi. Laisser le fou sur place permettrait de casser notre pyramide.',
          'The bishop steps back one square on its diagonal. If Black takes, the rook pawn recaptures and opens the file toward their king. Leaving the bishop there would let Black break our pyramid.',
        ],
        reply: [
          'e8g8',
          'Les Noirs roquent sans prendre le fou : ils évitent de nous ouvrir la colonne.',
          'Black castles without taking: this avoids opening the file for us.',
        ],
      },
      {
        move: 'f1d3',
        prompt: [
          'Quelle diagonale vise le roi noir qui vient de roquer ?',
          'Which diagonal points at the black king that has just castled?',
        ],
        why: [
          'Le second fou vise le pion devant le roi noir. Nos deux fous sont actifs et la voie du roque est libre.',
          'The second bishop aims at the pawn in front of the black king. Both our bishops are active and castling is available.',
        ],
        reply: [
          'b7b6',
          'Les Noirs préparent la sortie de leur dernier fou sur la grande diagonale.',
          'Black prepares to develop the last bishop on the long diagonal.',
        ],
      },
      {
        move: 'e1g1',
        prompt: [
          'Tout est sorti : comment mettre le roi à l’abri ? Touchez le roi, puis deux cases plus loin.',
          'Everything is out: how do you secure the king? Tap it, then two squares over.',
        ],
        why: [
          'Le petit roque protège le roi et active la tour en un seul coup. La mise en place est complète ; on peut maintenant attaquer.',
          'Kingside castling protects the king and activates the rook in one move. The setup is complete; now you can attack.',
        ],
      },
    ],
    recap: [
      [
        'Ordre : pion dame, fou, puis seulement pion roi.',
        'Order: queen pawn, bishop, and only then king pawn.',
      ],
      [
        'Fou attaqué par un fou : reculer d’une case plutôt que le laisser en prise.',
        'Bishop attacked by a bishop: step back one square rather than leave it there.',
      ],
      [
        'Ensuite, deux plans : installer le cavalier au centre ou pousser le pion roi.',
        'Next, two plans: plant the knight in the center or push the king pawn.',
      ],
    ],
  },
  {
    id: 'london-queen-pressure',
    title: [
      'Londres : la dame noire attaque',
      'London: the black queen attacks',
    ],
    goal: [
      'Répondre calmement quand la dame noire vise le pion laissé par notre fou.',
      'Answer calmly when the black queen targets the pawn our bishop left behind.',
    ],
    setup: 'd2d4 d7d5 c1f4 g8f6 e2e3 c7c5',
    steps: [
      {
        move: 'c2c3',
        prompt: [
          'Les Noirs attaquent le centre très tôt : comment tenir ?',
          'Black hits the center early: how do you hold it?',
        ],
        why: [
          'Le même pion de soutien que dans la mise en place. Il défend le centre et ouvre un passage à notre dame, qui va servir.',
          'The same supporting pawn as in the basic setup. It defends the center and opens a path for our queen, which will soon matter.',
        ],
        reply: [
          'b8c6',
          'Les Noirs ajoutent un attaquant contre notre pion central.',
          'Black adds an attacker against our central pawn.',
        ],
      },
      {
        move: 'b1d2',
        prompt: [
          'Quel cavalier sortir pour soutenir le centre ?',
          'Which knight comes out to support the center?',
        ],
        why: [
          'Le cavalier côté dame garde la structure intacte. L’autre cavalier peut encore attendre.',
          'The queenside knight keeps the structure intact. The other knight can still wait.',
        ],
        reply: [
          'd8b6',
          'La dame noire attaque le pion que notre fou protégeait avant de sortir. C’est le point faible du Londres.',
          'The black queen attacks the pawn our bishop used to protect. This is the London’s weak spot.',
        ],
      },
      {
        move: 'd1b3',
        prompt: [
          'Un pion sans défense est attaqué : quelle pièce le protège activement ?',
          'An undefended pawn is attacked: which piece protects it actively?',
        ],
        why: [
          'Notre dame se place face à la sienne et défend le pion. Si les Noirs échangent, notre pion de tour reprend et ouvre une colonne à la tour.',
          'Our queen faces theirs and defends the pawn. If Black trades, our rook pawn recaptures and opens a file for the rook.',
        ],
        reply: [
          'c5c4',
          'Un pion chasse notre dame, mais il cesse d’attaquer notre centre.',
          'A pawn chases our queen, but it stops attacking our center.',
        ],
      },
      {
        move: 'b3c2',
        prompt: [
          'La dame est chassée : où reculer en gardant le pion protégé ?',
          'The queen is chased: where can it retreat and still protect the pawn?',
        ],
        why: [
          'La dame recule d’une case en diagonale : elle protège toujours le pion et soutient une future poussée du pion roi. Échanger les dames aiderait la tour noire.',
          'The queen steps back one square diagonally: it still protects the pawn and supports a future king-pawn push. Trading queens would help the black rook.',
        ],
      },
    ],
    recap: [
      [
        'Quand le fou est sorti, le pion derrière lui devient une cible.',
        'Once the bishop is out, the pawn behind it becomes a target.',
      ],
      [
        'Dame contre dame : défendre en proposant l’échange.',
        'Queen against queen: defend while offering the trade.',
      ],
      [
        'Laisser l’adversaire échanger, plutôt que lui ouvrir une colonne.',
        'Let the opponent trade rather than opening a file for them.',
      ],
    ],
  },
  {
    id: 'london-bishop-tension',
    title: [
      'Londres : laisser les Noirs échanger',
      'London: let Black make the trade',
    ],
    goal: [
      'Transformer l’échange des fous en colonne ouverte pour notre tour.',
      'Turn the bishop trade into an open file for our rook.',
    ],
    setup: 'd2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 f8d6',
    steps: [
      {
        move: 'f4g3',
        prompt: [
          'Les fous se font face : comment inviter les Noirs à prendre ?',
          'The bishops face each other: how do you invite Black to take?',
        ],
        why: [
          'Le fou recule devant le pion du cavalier roi. Prendre nous-mêmes est jouable, mais la dame noire reprendrait en se développant. Ici, c’est notre tour qui profitera de l’échange.',
          'The bishop retreats in front of the king knight pawn. Taking first is playable, but the black queen would recapture and develop. Here our rook will benefit instead.',
        ],
        reply: [
          'd6g3',
          'Les Noirs acceptent et prennent le fou.',
          'Black accepts and takes the bishop.',
        ],
      },
      {
        move: 'h2g3',
        prompt: [
          'Avec quel pion reprendre pour réveiller une tour ?',
          'Which pawn should recapture to wake up a rook?',
        ],
        why: [
          'Le pion de la tour reprend vers le centre. La tour côté roi a maintenant une colonne ouverte sans avoir bougé. L’autre pion affaiblirait le pion roi.',
          'The rook pawn recaptures toward the center. The kingside rook now has an open file without moving. The other pawn would weaken the king pawn.',
        ],
        reply: [
          'b8d7',
          'Les Noirs développent leur cavalier et surveillent le centre.',
          'Black develops the knight and watches the center.',
        ],
      },
      {
        move: 'b1d2',
        prompt: [
          'Quelle pièce encore au départ peut soutenir le centre ?',
          'Which undeveloped piece can support the center?',
        ],
        why: [
          'Le cavalier côté dame sort et protège l’autre cavalier, qui pourra bientôt sauter au centre.',
          'The queenside knight develops and protects the other knight, which can soon jump into the center.',
        ],
        reply: [
          'e8g8',
          'Le roi noir roque du côté où notre colonne est ouverte.',
          'The black king castles on the side where our file is open.',
        ],
      },
      {
        move: 'f1d3',
        prompt: [
          'La tour vise un pion près du roi noir : quel renfort ajouter ?',
          'The rook targets a pawn near the black king: what can join in?',
        ],
        why: [
          'Le fou vise le même pion que la tour. Deux pièces attaquent ce point, donc ne vous pressez pas de roquer : la tour est déjà bien placée.',
          'The bishop targets the same pawn as the rook. Two pieces now attack it, so do not rush to castle: the rook is already well placed.',
        ],
        reply: [
          'c7c5',
          'Les Noirs contre-attaquent au centre.',
          'Black counterattacks in the center.',
        ],
      },
      {
        move: 'f3e5',
        prompt: [
          'Quelle pièce peut s’installer au centre et libérer la dame ?',
          'Which piece can settle in the center and free the queen?',
        ],
        why: [
          'Le cavalier s’installe au centre, soutenu par un pion. Il ouvre aussi à la dame la diagonale vers l’aile roi : tour, fou, cavalier et dame regardent le roi noir.',
          'The knight settles in the center, supported by a pawn. It also opens the queen’s diagonal toward the kingside: rook, bishop, knight and queen all face the black king.',
        ],
      },
    ],
    recap: [
      [
        'Ne pas se presser d’échanger : laisser l’adversaire prendre.',
        'Do not rush to trade: let the opponent take.',
      ],
      [
        'Reprendre avec le pion de tour, vers le centre.',
        'Recapture with the rook pawn, toward the center.',
      ],
      [
        'Colonne ouverte face au roi : attaquer avant de roquer.',
        'Open file facing the king: attack before castling.',
      ],
    ],
  },
  {
    id: 'london-kingside-attack',
    title: [
      'Londres : attaquer le roi roqué',
      'London: attack the castled king',
    ],
    goal: [
      'Reconnaître le sacrifice classique du fou quand le cavalier noir ne défend plus son roi.',
      'Spot the classic bishop sacrifice once the black knight no longer guards its king.',
    ],
    setup:
      'd2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 c7c5 c2c3 b8c6 b1d2 f8e7 f1d3 e8g8',
    steps: [
      {
        move: 'f3e5',
        prompt: [
          'Le fou noir laisse le centre libre : quelle pièce s’y installe ?',
          'The black bishop leaves the center free: which piece settles there?',
        ],
        why: [
          'Le cavalier prend le poste central et libère la diagonale de la dame. C’est le coup favori des maîtres dans cette position.',
          'The knight takes the central outpost and frees the queen’s diagonal. This is the masters’ favorite move in this position.',
        ],
        reply: [
          'c6e5',
          'Les Noirs échangent ce cavalier gênant.',
          'Black trades off this annoying knight.',
        ],
      },
      {
        move: 'd4e5',
        prompt: [
          'Comment reprendre en chassant le défenseur du roi noir ?',
          'How can you recapture and chase away the king’s defender?',
        ],
        why: [
          'Le pion reprend et attaque aussitôt le cavalier noir, seul défenseur du pion devant son roi.',
          'The pawn recaptures and at once attacks the black knight, the key defender of the pawn in front of its king.',
        ],
        reply: [
          'f6d7',
          'Le cavalier attaqué recule : le roi noir perd son meilleur défenseur.',
          'The attacked knight retreats: the black king loses its best defender.',
        ],
      },
      {
        move: 'h2h4',
        prompt: [
          'Quel pion peut soutenir un futur saut de cavalier près du roi ?',
          'Which pawn can support a future knight jump near the king?',
        ],
        why: [
          'Le pion de la tour avance de deux cases. Il soutiendra notre cavalier près du roi noir ; s’il est échangé, la tour gagne une colonne. C’est aussi le premier choix du moteur.',
          'The rook pawn advances two squares. It will support our knight near the black king; if it is traded, the rook gains a file. It is also the engine’s first choice.',
        ],
        reply: [
          'c5c4',
          'Erreur : les Noirs chassent le fou au lieu de fermer sa diagonale. Le sacrifice devient possible.',
          'A mistake: Black chases the bishop instead of closing its diagonal. The sacrifice now works.',
        ],
      },
      {
        move: 'd3h7',
        prompt: [
          'Le fou est attaqué et le roi mal défendu : quel coup force les Noirs ?',
          'The bishop is attacked and the king poorly guarded: what forces matters?',
        ],
        why: [
          'Le fou se sacrifie sur le pion devant le roi, avec échec. Il attire le roi à découvert. Avant de l’essayer, vérifiez trois choses : dame, cavalier et pion prêts à suivre.',
          'The bishop sacrifices itself on the pawn in front of the king, with check. It drags the king into the open. Before trying it, check three things: queen, knight and pawn ready to follow.',
        ],
        reply: [
          'g8h7',
          'Le roi prend le fou. S’il se cache dans le coin, la dame arrive et l’attaque est encore plus forte.',
          'The king takes the bishop. If it hides in the corner, the queen arrives and the attack is even stronger.',
        ],
      },
      {
        move: 'd1h5',
        prompt: [
          'Le roi est à découvert : quelle pièce donne échec ?',
          'The king is exposed: which piece gives check?',
        ],
        why: [
          'La dame utilise la diagonale libérée par le cavalier et donne échec. Le roi doit reculer.',
          'The queen uses the diagonal freed by the knight and gives check. The king has to step back.',
        ],
        reply: [
          'h7g8',
          'Seule case possible : le roi retourne derrière ses pions.',
          'The only square: the king returns behind its pawns.',
        ],
      },
      {
        move: 'd2f3',
        prompt: [
          'Il manque une pièce à l’attaque : laquelle appeler ?',
          'The attack needs one more piece: which one?',
        ],
        why: [
          'Le second cavalier arrive. Il menace de sauter près du roi, soutenu par le pion avancé, pour aider la dame à mater. Le moteur donne un net avantage aux Blancs malgré le fou sacrifié.',
          'The second knight arrives. It threatens to jump near the king, backed by the advanced pawn, to help the queen deliver mate. The engine gives White a clear advantage despite the sacrificed bishop.',
        ],
      },
    ],
    recap: [
      [
        'Signal : le cavalier qui protège le roi noir a disparu.',
        'Signal: the knight guarding the black king has gone.',
      ],
      [
        'Suite type : fou, dame, cavalier. Chaque coup crée une menace.',
        'Typical sequence: bishop, queen, knight. Every move makes a threat.',
      ],
      [
        'Sans dame et cavalier prêts à suivre, ne pas sacrifier.',
        'Without queen and knight ready to follow, do not sacrifice.',
      ],
    ],
  },
  {
    id: 'italian-castling',
    title: [
      'Italienne : centre, roque et patience',
      'Italian: center, castling and patience',
    ],
    goal: [
      'Développer vite, roquer tôt, puis préparer la poussée au centre.',
      'Develop fast, castle early, then prepare the central push.',
    ],
    setup: '',
    steps: [
      {
        move: 'e2e4',
        prompt: [
          'Comment occuper le centre en libérant le fou près du roi ?',
          'How can you occupy the center while freeing the kingside bishop?',
        ],
        why: [
          'Le pion roi avance de deux cases : il occupe le centre et ouvre la voie au fou et à la dame.',
          'The king pawn advances two squares: it occupies the center and opens lines for the bishop and queen.',
        ],
        reply: [
          'e7e5',
          'Les Noirs prennent la même place au centre.',
          'Black claims the same space in the center.',
        ],
      },
      {
        move: 'g1f3',
        prompt: [
          'Comment développer une pièce en attaquant le pion noir central ?',
          'How can you develop a piece while attacking the central black pawn?',
        ],
        why: [
          'Le cavalier sort avec une menace : prendre le pion central. Les Noirs doivent y répondre.',
          'The knight develops with a threat: taking the central pawn. Black has to respond.',
        ],
        reply: [
          'b8c6',
          'Un cavalier défend le pion attaqué.',
          'A knight defends the attacked pawn.',
        ],
      },
      {
        move: 'f1c4',
        prompt: [
          'Quelle diagonale vise le point fragile près du roi noir ?',
          'Which diagonal targets the weak point near the black king?',
        ],
        why: [
          'Le fou vise le pion que seul le roi noir défend. Le chemin du roque est maintenant libre.',
          'The bishop targets the pawn defended only by the black king. The way to castling is now clear.',
        ],
        reply: [
          'f8c5',
          'Les Noirs font de même : c’est la partie italienne.',
          'Black does the same: this is the Italian Game.',
        ],
      },
      {
        move: 'c2c3',
        prompt: [
          'Quel petit coup de pion prépare une grande poussée au centre ?',
          'Which small pawn move prepares a big central push?',
        ],
        why: [
          'Ce pion soutiendra l’avance du pion dame. Il donne aussi une case de repli à notre fou.',
          'This pawn will support the queen pawn’s advance. It also gives our bishop a retreat square.',
        ],
        reply: [
          'g8f6',
          'Le cavalier noir attaque notre pion central.',
          'The black knight attacks our central pawn.',
        ],
      },
      {
        move: 'd2d3',
        prompt: [
          'Notre pion central est attaqué : comment le défendre simplement ?',
          'Our central pawn is attacked: how can you defend it simply?',
        ],
        why: [
          'Le pion dame avance d’une case : le centre est solide et la grande poussée reste possible plus tard.',
          'The queen pawn advances one square: the center is solid and the big push remains possible later.',
        ],
        reply: [
          'd7d6',
          'Les Noirs consolident aussi leur pion central.',
          'Black also supports the central pawn.',
        ],
      },
      {
        move: 'e1g1',
        prompt: [
          'Le centre est stable : quelle est la priorité ? Touchez le roi, puis deux cases plus loin.',
          'The center is stable: what comes first? Tap the king, then two squares over.',
        ],
        why: [
          'Le petit roque met le roi en sécurité et sort la tour. C’est de loin le coup le plus joué par les maîtres ici.',
          'Kingside castling secures the king and brings out the rook. It is by far the masters’ most common move here.',
        ],
        reply: [
          'e8g8',
          'Les Noirs mettent aussi leur roi à l’abri.',
          'Black secures the king too.',
        ],
      },
      {
        move: 'f1e1',
        prompt: [
          'Quelle pièce peut soutenir le pion roi à distance ?',
          'Which piece can support the king pawn from a distance?',
        ],
        why: [
          'La tour se place derrière le pion roi. Une fois ce pion défendu, le pion dame est libre d’avancer.',
          'The rook goes behind the king pawn. With that pawn defended, the queen pawn is free to advance.',
        ],
        reply: [
          'a7a6',
          'Les Noirs donnent une case de repli à leur fou.',
          'Black gives the bishop a retreat square.',
        ],
      },
      {
        move: 'a2a4',
        prompt: [
          'Comment empêcher un pion noir de chasser notre fou ?',
          'How can you stop a black pawn from chasing our bishop?',
        ],
        why: [
          'Le pion de la tour freine l’avance noire sur cette aile et gagne de l’espace. Notre fou garde sa belle diagonale.',
          'The rook pawn restrains Black’s advance on that wing and gains space. Our bishop keeps its fine diagonal.',
        ],
        reply: [
          'c5a7',
          'Le fou noir se met à l’abri d’une attaque de pions.',
          'The black bishop steps away from a pawn attack.',
        ],
      },
      {
        move: 'h2h3',
        prompt: [
          'Quelle pièce noire pourrait clouer notre cavalier, et comment l’empêcher ?',
          'Which black piece could pin our knight, and how do you prevent it?',
        ],
        why: [
          'Le petit coup de pion devant la tour empêche le dernier fou noir de clouer notre cavalier sur la dame. Tout est prêt pour la poussée du pion dame.',
          'The small pawn move by the rook stops Black’s last bishop from pinning our knight to the queen. Everything is ready for the queen-pawn push.',
        ],
      },
    ],
    recap: [
      [
        'Centre, cavalier, fou, roque : le roi est à l’abri avant l’attaque.',
        'Center, knight, bishop, castling: king safety comes before attack.',
      ],
      [
        'Une tour derrière le pion roi libère le pion dame.',
        'A rook behind the king pawn frees the queen pawn.',
      ],
      [
        'Chaque petit coup de pion répond à une idée précise de l’adversaire.',
        'Each small pawn move answers a specific idea from the opponent.',
      ],
    ],
  },
];

const start =
  'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';

function squares(move: string) {
  const index = (at: number) =>
    (8 - Number(move[at + 1])) * 8 + move.charCodeAt(at) - 97;
  return { from: index(0), to: index(2) };
}

function play(board: string, move: string) {
  const { from, to } = squares(move);
  return playChessMove(board, from, to);
}

export type ChessLesson = {
  id: string;
  title: string;
  goal: string;
  recap: readonly string[];
  steps: readonly {
    board: string;
    from: number;
    to: number;
    prompt: string;
    why: string;
    reply?: string;
    replyFrom?: number;
    replyTo?: number;
  }[];
};

export function chessLessons(locale: 'fr' | 'en'): readonly ChessLesson[] {
  const text = ([fr, en]: Bilingual) => (locale === 'fr' ? fr : en);
  return lines.map((line) => {
    let board = line.setup.split(' ').filter(Boolean).reduce(play, start);
    return {
      id: line.id,
      title: text(line.title),
      goal: text(line.goal),
      recap: line.recap.map(text),
      steps: line.steps.map(({ move, prompt, why, reply }) => {
        const step = {
          board,
          ...squares(move),
          prompt: text(prompt).replace(/ (?=[?:])/g, '\u00a0'),
          why: text(why),
        };
        board = play(board, move);
        if (!reply) return step;
        const [answer, fr, en] = reply;
        board = play(board, answer);
        const { from, to } = squares(answer);
        return {
          ...step,
          reply: text([fr, en]),
          replyFrom: from,
          replyTo: to,
        };
      }),
    };
  });
}
