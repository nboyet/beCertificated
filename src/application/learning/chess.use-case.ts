export function chessLessons(locale: 'fr' | 'en'): readonly {
  id: string;
  title: string;
  steps: readonly {
    board: string;
    from: number;
    to: number;
    prompt: string;
    why: string;
  }[];
}[] {
  const text = (fr: string, en: string) => (locale === 'fr' ? fr : en);
  return [
    {
      id: 'london-classic',
      title: text(
        'Londres : sortir le fou avant les pions',
        'London: bishop before pawns',
      ),
      steps: [
        {
          board:
            'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR',
          from: 51,
          to: 35,
          prompt: text(
            'Comment prendre de l’espace au centre ?',
            'How can you claim space in the center?',
          ),
          why: text(
            'Le pion devant la dame avance de deux cases et contrôle une case centrale en diagonale. Le pion du roi serait aussi un début possible, mais nous choisissons ici le Londres. Les Noirs avancent ensuite leur pion dame face au nôtre.',
            'The pawn in front of the queen advances two squares and controls a central square diagonally. The king pawn is another possible start, but here we choose the London. Black then advances the queen pawn to face ours.',
          ),
        },
        {
          board:
            'rnbqkbnrppp.pppp...........p.......P............PPP.PPPPRNBQKBNR',
          from: 58,
          to: 37,
          prompt: text(
            'Quelle pièce peut sortir avant de fermer sa diagonale ?',
            'Which piece can develop before its diagonal closes?',
          ),
          why: text(
            'Le fou près de la dame traverse la diagonale libérée et vise le centre depuis une case noire. Avancer d’abord le pion devant le roi reste légal, mais enfermerait ce fou derrière nos pions. Les Noirs sortent ensuite leur cavalier du côté du roi.',
            'The bishop beside the queen uses the cleared diagonal and eyes the center from a dark square. Moving the king pawn first is legal, but would shut this bishop behind our pawns. Black then develops the kingside knight.',
          ),
        },
        {
          board:
            'rnbqkb.rppp.pppp.....n.....p.......P.B..........PPP.PPPPRN.QKBNR',
          from: 52,
          to: 44,
          prompt: text(
            'Comment soutenir notre pion central ?',
            'How can you support our central pawn?',
          ),
          why: text(
            'Le pion devant le roi avance d’une case : il défend notre pion central en diagonale et libère le fou blanc resté près du roi. Sortir un cavalier serait aussi possible ; l’objectif ici est de bâtir un soutien de pions. Les Noirs ouvrent ensuite la diagonale de leur fou du côté du roi.',
            'The king pawn advances one square: it defends our central pawn diagonally and frees the light-squared bishop beside the king. Developing a knight is also possible; here the goal is pawn support. Black then opens the diagonal for the kingside bishop.',
          ),
        },
        {
          board:
            'rnbqkb.rppp..ppp....pn.....p.......P.B......P...PPP..PPPRN.QKBNR',
          from: 62,
          to: 45,
          prompt: text(
            'Comment développer une pièce tout en surveillant le centre ?',
            'How can you develop a piece while watching the center?',
          ),
          why: text(
            'Le cavalier près du roi saute vers le centre et protège notre pion avancé. Le cavalier près de la dame pourrait aussi sortir, mais cette étape prépare d’abord l’aile du roi. Les Noirs poussent ensuite le pion de l’aile dame qui attaque notre pion central.',
            'The knight beside the king jumps toward the center and protects our advanced pawn. The queenside knight could develop too, but this step prepares the kingside first. Black then pushes the queenside pawn that attacks our central pawn.',
          ),
        },
        {
          board:
            'rnbqkb.rpp...ppp....pn....pp.......P.B......PN..PPP..PPPRN.QKB.R',
          from: 50,
          to: 42,
          prompt: text(
            'Comment renforcer le centre attaqué ?',
            'How can you reinforce the attacked center?',
          ),
          why: text(
            'Le pion situé devant le fou de la dame avance d’une case et ajoute une défense à notre pion central. Avec le pion devant le roi, il forme la base du triangle. Développer une pièce reste possible, mais ne construit pas ce soutien. Les Noirs sortent ensuite leur second cavalier.',
            'The pawn in front of the queen bishop advances one square and adds a defender to our central pawn. Together with the king pawn, it forms the base of the triangle. Developing a piece is possible, but does not build this pawn support. Black then develops the other knight.',
          ),
        },
        {
          board:
            'r.bqkb.rpp...ppp..n.pn....pp.......P.B....P.PN..PP...PPPRN.QKB.R',
          from: 61,
          to: 43,
          prompt: text(
            'Comment activer le fou resté près du roi ?',
            'How can you activate the bishop still beside the king?',
          ),
          why: text(
            'Le fou blanc rejoint la diagonale qui vise le pion noir devant la tour du côté du roi. Ce n’est pas encore une menace gagnante : nous développons une pièce. Une sortie du cavalier reste possible. Les Noirs placent ensuite leur fou face à notre fou avancé sur case noire.',
            'The light-squared bishop joins the diagonal toward the black pawn in front of the kingside rook. This is not yet a winning threat: we are developing a piece. A knight move is also possible. Black then places a bishop opposite our advanced dark-squared bishop.',
          ),
        },
        {
          board:
            'r.bqk..rpp...ppp..nbpn....pp.......P.B....PBPN..PP...PPPRN.QK..R',
          from: 57,
          to: 51,
          prompt: text(
            'Comment sortir le dernier cavalier sans déplacer le triangle ?',
            'How can you develop the last knight without moving the triangle?',
          ),
          why: text(
            'Le cavalier près de la dame rejoint la case libérée devant elle. Il soutient une future avancée du pion devant le roi ; le triangle reste intact. Un échange des fous serait aussi légal, mais l’objectif de cette étape est de terminer le développement des cavaliers.',
            'The knight beside the queen reaches the square cleared in front of her. It supports a future advance of the king pawn while the triangle stays intact. Exchanging bishops is also legal, but this step aims to finish developing the knights.',
          ),
        },
      ],
    },
    {
      id: 'london-pressure',
      title: text(
        'Londres : le triangle sous pression',
        'London: the triangle under pressure',
      ),
      steps: [
        {
          board:
            'rnbqkb.rpp..pppp.....n....pp.......P.B......P...PPP..PPPRN.QKBNR',
          from: 50,
          to: 42,
          prompt: text(
            'Le pion noir attaque notre centre : comment le consolider ?',
            'The black pawn attacks our center: how can you reinforce it?',
          ),
          why: text(
            'Le pion devant le fou de la dame avance d’une case et défend le pion central menacé par le pion noir venu de l’aile. Échanger au centre serait possible ; nous choisissons de conserver le triangle. Les Noirs ajoutent ensuite un cavalier à la pression sur notre centre.',
            'The pawn in front of the queen bishop advances one square and defends the central pawn attacked by Black’s wing pawn. A central exchange is possible; we choose to keep the triangle. Black then adds a knight to the pressure on our center.',
          ),
        },
        {
          board:
            'r.bqkb.rpp..pppp..n..n....pp.......P.B....P.P...PP...PPPRN.QKBNR',
          from: 57,
          to: 51,
          prompt: text(
            'Comment développer un cavalier derrière ce triangle ?',
            'How can you develop a knight behind this triangle?',
          ),
          why: text(
            'Le cavalier près de la dame utilise la case vide devant elle, sans pousser un pion du triangle. L’autre cavalier peut aussi se développer ; nous réservons ici au premier un rôle de soutien à une future poussée centrale. Les Noirs avancent ensuite leur pion devant le roi d’une case.',
            'The knight beside the queen uses the empty square in front of her without moving a triangle pawn. The other knight can also develop; here we give the first a supporting role for a future central push. Black then advances the king pawn one square.',
          ),
        },
        {
          board:
            'r.bqkb.rpp...ppp..n.pn....pp.......P.B....P.P...PP.N.PPPR..QKBNR',
          from: 62,
          to: 45,
          prompt: text(
            'Comment ajouter une défense au pion central ?',
            'How can you add a defender to the central pawn?',
          ),
          why: text(
            'Le cavalier près du roi rejoint une case d’où il protège notre pion central, déjà attaqué par un pion et un cavalier noirs. Sortir le fou blanc reste possible, mais n’ajoute pas cette défense. Les Noirs développent ensuite un fou en face de notre fou avancé.',
            'The kingside knight reaches a square from which it protects our central pawn, already attacked by a black pawn and knight. Developing the light-squared bishop is possible, but does not add this defender. Black then develops a bishop opposite our advanced bishop.',
          ),
        },
        {
          board:
            'r.bqk..rpp...ppp..nbpn....pp.......P.B....P.PN..PP.N.PPPR..QKB.R',
          from: 61,
          to: 43,
          prompt: text(
            'Comment continuer le développement sans casser la structure ?',
            'How can you keep developing without breaking the structure?',
          ),
          why: text(
            'Le fou resté près du roi sort devant le triangle et vise une diagonale vers l’aile du roi noir. Nous conservons nos trois pions centraux. Échanger les fous qui se font face serait aussi possible : sortir ce fou est un choix de développement, pas une obligation tactique.',
            'The bishop still beside the king develops in front of the triangle and eyes a diagonal toward the black kingside. Our three central pawns remain in place. Exchanging the bishops facing each other is also possible: this move is a development choice, not a tactical necessity.',
          ),
        },
      ],
    },
    {
      id: 'london-exchange',
      title: text(
        'Londres : accepter l’échange des fous',
        'London: accepting the bishop exchange',
      ),
      steps: [
        {
          board:
            'rnbqk..rppp..ppp...bpn.....p.......P.B......PN..PPP..PPPRN.QKB.R',
          from: 37,
          to: 19,
          prompt: text(
            'Les fous se font face : comment accepter l’échange ?',
            'The bishops face each other: how can you accept the exchange?',
          ),
          why: text(
            'Notre fou avancé capture le fou noir sur la même diagonale. La dame noire peut reprendre : nous échangeons des pièces de même valeur, sans gagner de matériel. Reculer notre fou serait une autre option. Sur le plateau suivant, la dame noire a remplacé les deux fous échangés.',
            'Our advanced bishop captures the black bishop on the same diagonal. The black queen can recapture: we trade equal pieces without winning material. Retreating our bishop is another option. On the next board, the black queen has replaced the two exchanged bishops.',
          ),
        },
        {
          board:
            'rnb.k..rppp..ppp...qpn.....p.......P........PN..PPP..PPPRN.QKB.R',
          from: 61,
          to: 43,
          prompt: text(
            'Après l’échange, quelle pièce peut rejoindre le jeu ?',
            'After the exchange, which piece can join the game?',
          ),
          why: text(
            'Notre fou blanc sort près du pion central et ouvre l’espace à côté du roi. Attaquer la dame tout de suite n’est pas nécessaire : le but est de développer nos pièces. Une sortie de cavalier reste possible. Les Noirs poussent ensuite un pion de l’aile pour attaquer notre centre.',
            'Our light-squared bishop develops beside the central pawn and clears space next to the king. There is no need to attack the queen immediately: the goal is development. A knight move is also possible. Black then pushes a wing pawn to attack our center.',
          ),
        },
        {
          board:
            'rnb.k..rpp...ppp...qpn....pp.......P.......BPN..PPP..PPPRN.QK..R',
          from: 57,
          to: 51,
          prompt: text(
            'Comment mobiliser la dernière pièce légère restée au départ ?',
            'How can you mobilize the last minor piece on its starting square?',
          ),
          why: text(
            'Le cavalier près de la dame sort devant elle et soutient une future poussée du pion devant le roi. Renforcer le centre avec un pion reste possible ; nous privilégions ici le développement. L’échange précédent n’a ni doublé nos pions ni gagné une pièce.',
            'The knight beside the queen develops in front of her and supports a future king-pawn push. Reinforcing the center with a pawn is also possible; here we prioritize development. The earlier exchange neither doubled our pawns nor won a piece.',
          ),
        },
      ],
    },
    {
      id: 'london-center',
      title: text(
        'Londres : préparer puis ouvrir le centre',
        'London: preparing to open the center',
      ),
      steps: [
        {
          board:
            'r.bqk..r.p..bpppp.n.pn....pp.......P.B....PBPN..PP.N.PPPR..QK..R',
          from: 44,
          to: 36,
          prompt: text(
            'Nos pièces sont sorties : comment contester davantage le centre ?',
            'Our pieces are developed: how can you challenge the center further?',
          ),
          why: text(
            'Le pion devant le roi avance d’une case, soutenu par le fou blanc et le cavalier placé devant la dame. Attendre reste possible ; cette poussée cherche à ouvrir le centre avec des pièces prêtes à reprendre. Les Noirs capturent ce pion avec leur pion central sur le plateau suivant.',
            'The king pawn advances one square, supported by the light-squared bishop and the knight in front of the queen. Waiting is possible; this push aims to open the center with pieces ready to recapture. Black captures this pawn with the central pawn on the next board.',
          ),
        },
        {
          board:
            'r.bqk..r.p..bpppp.n.pn....p........PpB....PB.N..PP.N.PPPR..QK..R',
          from: 51,
          to: 36,
          prompt: text(
            'Le pion noir vient de capturer : comment rétablir le matériel ?',
            'The black pawn has captured: how can you restore material balance?',
          ),
          why: text(
            'Le cavalier placé devant la dame capture le pion noir au centre. Le fou pourrait aussi reprendre ; nous choisissons le cavalier pour l’activer. Les Noirs l’échangent ensuite avec leur cavalier du côté du roi : sur le plateau suivant, un cavalier noir occupe sa place.',
            'The knight in front of the queen captures the black central pawn. The bishop could also recapture; we choose the knight to activate it. Black then exchanges it with the kingside knight: on the next board, a black knight occupies its place.',
          ),
        },
        {
          board:
            'r.bqk..r.p..bpppp.n.p.....p........PnB....PB.N..PP...PPPR..QK..R',
          from: 43,
          to: 36,
          prompt: text(
            'Après l’échange des cavaliers, comment reprendre ?',
            'After the knight exchange, how can you recapture?',
          ),
          why: text(
            'Le fou blanc capture le cavalier noir au centre. Chaque camp a perdu un pion et un cavalier : aucun gain matériel, mais notre fou est actif et le centre plus ouvert. Cette reprise termine la séquence préparée ; un autre développement laisserait ici une pièce de moins.',
            'The light-squared bishop captures the black knight in the center. Each side has lost a pawn and a knight: no material gain, but our bishop is active and the center is more open. This recapture completes the prepared sequence; another developing move would leave us a piece down.',
          ),
        },
      ],
    },
    {
      id: 'italian-development',
      title: text(
        'Italienne : centre et développement',
        'Italian: center and development',
      ),
      steps: [
        {
          board:
            'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR',
          from: 52,
          to: 36,
          prompt: text(
            'Comment occuper le centre en libérant le fou près du roi ?',
            'How can you occupy the center while freeing the kingside bishop?',
          ),
          why: text(
            'Le pion devant le roi avance de deux cases et ouvre la diagonale de son fou. Le pion devant la dame est aussi un bon début, mais mène à d’autres ouvertures. Les Noirs répondent par la même avancée de leur pion devant le roi.',
            'The king pawn advances two squares and opens its bishop’s diagonal. The queen pawn is also a good start, but leads to other openings. Black replies with the same advance of the king pawn.',
          ),
        },
        {
          board:
            'rnbqkbnrpppp.ppp............p.......P...........PPPP.PPPRNBQKBNR',
          from: 62,
          to: 45,
          prompt: text(
            'Comment développer une pièce en attaquant le pion noir central ?',
            'How can you develop a piece while attacking the central black pawn?',
          ),
          why: text(
            'Le cavalier près du roi saute vers le centre et attaque le pion noir avancé. Sortir le fou est possible, mais n’attaque pas ce pion. Les Noirs développent ensuite leur cavalier près de la dame, qui défend le pion attaqué.',
            'The kingside knight jumps toward the center and attacks the advanced black pawn. Developing the bishop is possible, but does not attack this pawn. Black then develops the queenside knight, defending the attacked pawn.',
          ),
        },
        {
          board:
            'r.bqkbnrpppp.ppp..n.........p.......P........N..PPPP.PPPRNBQKB.R',
          from: 61,
          to: 34,
          prompt: text(
            'Quelle diagonale permet au fou de viser près du roi noir ?',
            'Which diagonal lets the bishop aim near the black king?',
          ),
          why: text(
            'Le fou près du roi sort sur une diagonale qui vise le pion voisin du roi noir, défendu seulement par ce roi. Cela ne suffit pas pour capturer sans risque : nous développons une pièce. Une sortie de cavalier reste possible. Les Noirs placent ensuite leur fou sur la diagonale symétrique.',
            'The kingside bishop develops on a diagonal toward the pawn beside the black king, defended only by that king. This does not make a capture safe: we are developing a piece. A knight move is also possible. Black then places a bishop on the matching diagonal.',
          ),
        },
        {
          board:
            'r.bqk.nrpppp.ppp..n.......b.p.....B.P........N..PPPP.PPPRNBQK..R',
          from: 50,
          to: 42,
          prompt: text(
            'Comment préparer un renfort de pions au centre ?',
            'How can you prepare pawn support for the center?',
          ),
          why: text(
            'Le pion devant le fou de la dame avance d’une case et contrôle la case où notre pion dame pourrait avancer de deux cases. Développer le cavalier serait aussi possible ; nous préparons ici une structure de pions. Les Noirs sortent ensuite leur cavalier près du roi et attaquent notre pion central.',
            'The pawn in front of the queen bishop advances one square and controls the square our queen pawn could reach with a two-square advance. Developing the knight is also possible; here we prepare pawn support. Black then develops the kingside knight and attacks our central pawn.',
          ),
        },
        {
          board:
            'r.bqk..rpppp.ppp..n..n....b.p.....B.P.....P..N..PP.P.PPPRNBQK..R',
          from: 51,
          to: 43,
          prompt: text(
            'Notre pion central est attaqué : comment le soutenir ?',
            'Our central pawn is attacked: how can you support it?',
          ),
          why: text(
            'Le pion devant la dame avance d’une case et défend notre pion central en diagonale. Il libère aussi le fou resté près de la dame. Une poussée de deux cases ouvrirait davantage le jeu ; nous choisissons un soutien calme. Les Noirs avancent ensuite leur pion dame d’une case.',
            'The queen pawn advances one square and defends our central pawn diagonally. It also frees the bishop beside the queen. A two-square push would open the game further; we choose quiet support. Black then advances the queen pawn one square.',
          ),
        },
        {
          board:
            'r.bqk..rppp..ppp..np.n....b.p.....B.P.....PP.N..PP...PPPRNBQK..R',
          from: 57,
          to: 51,
          prompt: text(
            'Comment sortir le dernier cavalier en gardant les pions en place ?',
            'How can you develop the last knight while keeping the pawns in place?',
          ),
          why: text(
            'Le cavalier près de la dame rejoint la case libérée devant elle et défend le pion central. Sortir le fou de la dame est aussi possible ; cette étape mobilise le dernier cavalier. Le fou doit encore bouger pour ne plus être gêné par ce cavalier : le développement n’est pas terminé.',
            'The queenside knight reaches the square cleared in front of the queen and defends the central pawn. Developing the queen bishop is also possible; this step mobilizes the last knight. The bishop still needs to move beyond this knight: development is not finished.',
          ),
        },
      ],
    },
  ];
}
