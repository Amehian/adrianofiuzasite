export interface Project {
  icon: string;
  title: string;
  description: string;
  igLink: string;
  credits?: string;
  images: string[];
}

export const projectsData: Project[] = [
  {
    icon: "https://images.weserv.nl/?url=i.ibb.co/MkXVsL84/imagem-2026-07-27-201843585.png",
    title: "INCLUA",
    description:
      "Projeto voltado para a promoção da inclusão social e da cidadania. Fortalece a inclusão, combate desigualdades e atua como ponte entre comunidades periféricas/tradicionais e políticas públicas.",
    igLink: "https://www.instagram.com/inclua_luabranca/",
    images: [
      "https://images.weserv.nl/?url=i.ibb.co/1fcRKMV7/C772-AF38-52-E6-4825-901-B-1-D7-C0-C6-D048-C.png",
      "https://images.weserv.nl/?url=i.ibb.co/x83rMXDz/303-B13-AE-2525-438-D-9-DB3-45-B5-E449-D380.png",
      "https://images.weserv.nl/?url=i.ibb.co/rGG6FSy6/D9419735-CE5-E-4598-BE80-62-E5-BA770-A63.png",
    ],
  },
  {
    icon: "https://images.weserv.nl/?url=i.ibb.co/G4RbXT60/imagem-2026-07-27-201836130.png",
    title: "AFUANA",
    description:
      "Vivências LGBTI+ de Matriz Africana. Educação em direitos humanos, combate à LGBTfobia e ao racismo religioso.",
    igLink: "https://www.instagram.com/afuana_lgbti/",
    images: [
      "https://images.weserv.nl/?url=i.ibb.co/d473SMtm/D5-F050-EE-1-AB7-47-A7-9934-A0-FC4-CD1-C25-F.png",
      "https://images.weserv.nl/?url=i.ibb.co/PZ3CQrVk/4912111-A-CB3-E-41-CA-BCB3-AE71-FAF999-BA.png",
      "https://images.weserv.nl/?url=i.ibb.co/XxyYt7Tc/B1-D08-B34-B506-48-C9-9997-45333-D3-BAE38.png",
    ],
  },
  {
    icon: "https://images.weserv.nl/?url=i.ibb.co/3mbbF50g/imagem-2026-07-27-201829280.png",
    title: "Sambadeiras de Roda",
    description:
      "Iniciativa de valorização da cultura afro-brasileira pelo samba tradicional. Preserva tradições, fortalece o protagonismo feminino.",
    igLink: "https://www.instagram.com/sambadeirasderoda/",
    images: [
      "https://images.weserv.nl/?url=i.ibb.co/5XSLqK7j/B2-CB4-F89-86-AD-43-B7-8-A96-C966-C6-A12-BD7.png",
      "https://images.weserv.nl/?url=i.ibb.co/1YQ6sddw/C951-A421-B584-4866-A56-B-B8-CCA9237748.png",
      "https://images.weserv.nl/?url=i.ibb.co/spKTJRL4/1-CD65040-2130-4-F84-B7-F2-8-BBA44-E04-C5-C.png",
    ],
  },
  {
    icon: "https://images.weserv.nl/?url=i.ibb.co/Z1ps36LY/imagem-2026-07-27-201850035.png",
    title: "KAFUA",
    description:
      "Projeto permanente vinculado ao coletivo, focado em fortalecimento comunitário, cultura afro-brasileira, formação social e teatro de terreiro.",
    igLink: "https://www.instagram.com/kafuateatrodeterreiro/",
    images: [
      "https://images.weserv.nl/?url=i.ibb.co/cc1KSLNX/74786142-61-E8-427-B-A867-DBDD3-E1-D1583.png",
      "https://images.weserv.nl/?url=i.ibb.co/Fkhn1mZ5/27-D49-CA2-92-D1-49-B4-A5-ED-99-BBDD961-CA6.png",
    ],
  },
  {
    icon: "https://images.weserv.nl/?url=i.ibb.co/jPLZxFJL/imagem-2026-07-27-201818249.png",
    title: "Maracatu do Boiadeiro",
    description:
      "O Maracatu do Boiadeiro Boi Brilhante resgata e valoriza a tradição cultural do maracatu, unindo a força da cultura afro-brasileira com a figura do vaqueiro nordestino.",
    igLink: "https://www.instagram.com/maracatudoboiadeiro/",
    credits: "Fotos: @seven_type_beat.wav e @kilendele_",
    images: [
      "https://images.weserv.nl/?url=i.ibb.co/xK3nwpZS/86-DC1175-6-A0-A-40-C0-8-A98-78323-F864647.png",
      "https://images.weserv.nl/?url=i.ibb.co/TMnS2P5Y/D5760-ED7-9447-40-D0-8917-F8-C68-E40330-D.png",
      "https://images.weserv.nl/?url=i.ibb.co/DfvTg06C/13-CDEEC0-27-B5-40-F9-B696-54003-F0-EEE40.png",
    ],
  },
];

export const otherInitiatives = ["Busca Folha", "Maré Cheia", "Tesouraria Comunitária"];
