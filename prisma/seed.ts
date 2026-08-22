import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  // 1. Candidate Profile
  await db.candidateProfile.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      name: 'Adriano Fiúza',
      photoUrl: '/candidato.jpg',
      bannerUrl: '/campaign-banner.png',
      description: 'Candidato a Deputado Federal pelo PSOL-DF, número 5001. Do terreiro para o Brasil — um projeto de nação que nasce das raízes.',
      info: JSON.stringify({
        partido: 'PSOL',
        numero: '5001',
        cargo: 'Deputado Federal',
        uf: 'DF',
        slogan: 'Do Terreiro para o Brasil'
      })
    }
  })
  console.log('✓ CandidateProfile seeded')

  // 2. Proposals
  const propostasData = [
    { icon: '🛐', title: 'Comunidades Tradicionais de Terreiro', message: 'Terreiro é patrimônio, é território, é política pública. Quem cuida do axé, cuida da cidade.', items: ['Terreiro Tem Endereço: Regularização fundiária dos barracões e segurança de posse dos territórios tradicionais.', 'Proteção e segurança dos templos: Linha orçamentária federal para proteção física e protocolo de resposta rápida a ataques.', 'Chão Sagrado é Meio Ambiente: Preservação ambiental dos territórios e reconhecimento como áreas de relevância socioambiental.', 'Marco Legal dos Terreiros na Prática: Apoio ao PL 1279/2022, garantindo inviolabilidade dos territórios.'] },
    { icon: '✊🏾', title: 'Juventude Negra', message: 'Queremos nossos jovens vivos, na universidade e no trabalho! Não nas estatísticas de violência.', items: ['Juventude Negra Viva no DF: Territorialização do PJNV com foco em redução da letalidade, saúde mental e primeiro emprego.', 'Cursinho Popular é Política de Estado: Financiamento estável a cursinhos populares e pré-vestibulares comunitários.', 'Permanecer para Formar: Ampliação da bolsa-permanência e auxílios para cotistas negros na UnB.', 'Educação que Emancipa: Apoio à implementação efetiva da Lei 10.639/2003 com formação docente e material didático.'] },
    { icon: '⚖️', title: 'Combate ao Racismo', message: 'Racismo estrutural tem endereço: é a fila do SUS, a escola sem a nossa história, a maternidade que falha com a mulher negra.', items: ['Educação antirracista fiscalizada: Mecanismo federal de monitoramento e fiscalização da Lei 10.639/2003.', 'Saúde Sem Racismo no DF: Implementação da PNSIPN e enfrentamento à mortalidade materna negra.', 'Quesito Raça/Cor: Contar para Cuidar: Garantir o preenchimento do quesito raça/cor no SUS.', 'Observatório das Leis Raciais: Mapeamento legislativo para monitorar PLs da agenda racial.', 'Acessar Direitos e Superar o Racismo: Emendas para fortalecer serviços públicos nas RAs de maioria negra.'] },
    { icon: '🏭', title: 'Direitos Humanos e Trabalho', message: 'Menos exploração, mais vida. Quem trabalha 6x1, quem cuida de um filho atípico, quem é "PJ" à força, merece proteção do Estado.', items: ['Vida Além do Trabalho: Fim da Escala 6x1, defendendo redução de jornada sem redução salarial.', 'Trabalho com Carteira, Não com CNPJ Forçado: Combate à pejotização fraudulenta e regulamentação do trabalho por aplicativos.', 'Cuidar de Quem Cuida: Apoio a pessoas atípicas e mães atípicas com acompanhamento psicossocial no SUS.', 'Trabalho Digno no DF: Geração de emprego formal e qualificação profissional nas RAs de maior desemprego.'] },
    { icon: '🏳️‍🌈', title: 'População LGBTI+', message: 'Direito de existir, com harmonização técnica com a base de terreiro.', items: ['SUS que Acolhe: Saúde integral LGBTI+ e ambulatórios trans, defendendo o PAES Pop Trans.', 'Cidadania também é Trabalho Digno: Programa de empregabilidade trans (bolsa + EJA + intermediação).', 'Contar Para Proteger: Produção de dados oficiais desagregados e efetivação da criminalização da LGBTfobia.', 'Existir em Todo Território: Fomento à circulação e produção cultural LGBTI+ em todas as RAs.'] },
  ]

  for (let i = 0; i < propostasData.length; i++) {
    const p = propostasData[i]
    await db.proposal.create({
      data: {
        icon: p.icon,
        title: p.title,
        message: p.message,
        items: JSON.stringify(p.items),
        order: i,
      }
    })
  }
  console.log('✓ Proposals seeded')

  // 3. Trajectory
  const trajectoryData = [
    { year: '2008', title: 'Raízes no Terreiro', description: 'Início do ativismo nas comunidades de terreiro de Paranoá, organizando eventos culturais e ações comunitárias.' },
    { year: '2012', title: 'INCLUA nasce', description: 'Criação do projeto INCLUA — promoção da inclusão social, cidadania e combate às desigualdades.' },
    { year: '2015', title: 'AFUANA — Vivências LGBTI+', description: 'Fundação do AFUANA, projeto de educação em direitos humanos com foco na população LGBTI+ de matriz africana.' },
    { year: '2018', title: 'KAFUA Teatro de Terreiro', description: 'Lançamento do KAFUA, projeto permanente de fortalecimento comunitário, cultura afro e teatro de terreiro.' },
    { year: '2020', title: 'Sambadeiras de Roda', description: 'Iniciativa de valorização do samba tradicional de roda, protagonismo feminino e preservação da memória afro.' },
    { year: '2022', title: 'Maracatu do Boiadeiro', description: 'Resgate da tradição cultural do Maracatu, unindo cultura afro-brasileira e figura do vaqueiro nordestino.' },
    { year: '2026', title: 'Candidato a Deputado Federal', description: 'Do Norte de Minas Gerais para o Brasil — projeto de nação que nasce das raízes, candidato pelo PSOL-DF, número 5001.' },
  ]

  for (let i = 0; i < trajectoryData.length; i++) {
    await db.trajectoryItem.create({ data: { ...trajectoryData[i], order: i } })
  }
  console.log('✓ Trajectory seeded')

  // 4. Supporter Voices
  const voicesData = [
    { name: 'Felipe Mendes', role: 'Taata Ndenge Meangunzo', quote: 'Adriano é um zelador de santo que nunca esqueceu de onde veio. Luta com amor, com fé e com a verdade.' },
    { name: 'Brenda Paixão', role: 'Muzenza Lukambila', quote: 'O projeto INCLUA mudou a vida de centenas de jovens na nossa comunidade. Adriano transforma palavras em ação.' },
    { name: 'Ana Cordeiro', role: 'Makota Ndalulo', quote: 'Pela primeira vez, temos um candidato que realmente entende as dores e os sonhos da periferia do DF.' },
    { name: 'Kallyel', role: 'Muzenza Kialukongo', quote: 'O AFUANA me mostrou que ser negro e LGBTI+ é motivo de orgulho, não de vergonha. Adriano abriu portas.' },
  ]

  for (let i = 0; i < voicesData.length; i++) {
    await db.supporterVoice.create({ data: { ...voicesData[i], order: i } })
  }
  console.log('✓ Supporter Voices seeded')

  // 5. News
  const newsData = [
    { title: 'Adriano Fiúza participa de audiência pública sobre comunidades tradicionais de terreiro no DF', content: '', imageUrl: '', date: '15 Ago' },
    { title: 'Projeto INCLUA completa 12 anos de atuação com mais de 3.000 jovens impactados', content: '', imageUrl: '', date: '10 Ago' },
    { title: 'Campanha arrecada 5.000 assinaturas para pauta de direitos humanos no Congresso', content: '', imageUrl: '', date: '05 Ago' },
    { title: 'KAFUA Teatro de Terreiro apresenta nova temporada com espetáculo "Axé da Periferia"', content: '', imageUrl: '', date: '01 Ago' },
    { title: 'Adriano Fiúza recebe endorse de organizações LGBTI+ do Distrito Federal', content: '', imageUrl: '', date: '28 Jul' },
  ]

  for (let i = 0; i < newsData.length; i++) {
    await db.newsItem.create({ data: { ...newsData[i], order: i } })
  }
  console.log('✓ News seeded')

  // 6. Gallery
  const galleryData = [
    { title: 'Terreiro Kalla Muisu — Sacerdote Candomblé Angola', type: 'photo', url: '/terreiro-sacerdote.png', caption: 'Terreiro Kalla Muisu — Sacerdote Candomblé Angola', featured: true },
    { title: 'Campanha — Adriano Fiúza 5001', type: 'photo', url: '/gallery/foto-01.png', caption: 'Campanha — Adriano Fiúza 5001', featured: false },
    { title: 'Procissão do Terreiro — Axé e Comunidade', type: 'photo', url: '/terreiro-processao.png', caption: 'Procissão do Terreiro — Axé e Comunidade', featured: false },
    { title: 'Caminhada — Pelo Norte de Minas', type: 'photo', url: '/gallery/foto-02.png', caption: 'Caminhada — Pelo Norte de Minas', featured: false },
    { title: 'Comunidade — Juntos Somos Mais Fortes', type: 'photo', url: '/gallery/foto-03.png', caption: 'Comunidade — Juntos Somos Mais Fortes', featured: false },
    { title: 'Adriano Fiúza — Voz do Povo', type: 'photo', url: '/gallery/foto-04.png', caption: 'Adriano Fiúza — Voz do Povo', featured: false },
    { title: '5001 — PSOL-DF', type: 'photo', url: '/gallery/foto-05.png', caption: '5001 — PSOL-DF', featured: false },
  ]

  for (let i = 0; i < galleryData.length; i++) {
    await db.galleryItem.create({ data: { ...galleryData[i], order: i } })
  }
  console.log('✓ Gallery seeded')

  // 7. Events
  await db.event.create({
    data: {
      title: 'Adesivaço do Fiuza',
      description: 'Amanhã! Venha participar do adesivaço e fortalecer nossa rede de apoio.',
      date: '16 Ago 2026 — 07:30',
      location: 'Feira do Produtor — Paranoá',
      type: 'campaign',
      important: true,
    }
  })
  console.log('✓ Events seeded')

  // 8. Social Links
  const socialLinks = [
    { platform: 'Instagram', url: 'https://instagram.com/adrianofiuza5001', icon: 'Instagram', label: '@adrianofiuza5001' },
    { platform: 'YouTube', url: 'https://youtube.com/@adrianofiuza', icon: 'Youtube', label: 'Adriano Fiúza' },
    { platform: 'WhatsApp', url: 'https://wa.me/5500000000000', icon: 'MessageCircle', label: 'WhatsApp' },
    { platform: 'Facebook', url: 'https://facebook.com/adrianofiuza5001', icon: 'Facebook', label: 'Facebook' },
    { platform: 'Twitter', url: 'https://twitter.com/adrianofiuza5001', icon: 'Twitter', label: '@adrianofiuza5001' },
    { platform: 'Doação', url: 'https://euapoio.vc/adrianofiuza', icon: 'Heart', label: 'Doar' },
  ]

  for (let i = 0; i < socialLinks.length; i++) {
    await db.socialLink.create({ data: { ...socialLinks[i], order: i } })
  }
  console.log('✓ Social Links seeded')

  // 9. Partners
  const partners = [
    { name: 'Central de Movimentos Populares', short: 'CMP', color: '#ff8608' },
    { name: 'União Brasileira de Mulheres', short: 'UBM', color: '#628706' },
    { name: 'Movimento Negro Unificado', short: 'MNU', color: '#ff8608' },
    { name: 'PSOL Distrito Federal', short: 'PSOL-DF', color: '#628706' },
    { name: 'Coletivo INCLUA', short: 'INCLUA', color: '#ff8608' },
    { name: 'Federação de Associações de Terreiros', short: 'FAT', color: '#628706' },
    { name: 'Articulação LGBTI+ do DF', short: 'ALDF', color: '#ff8608' },
    { name: 'Rede Emancipa', short: 'Emancipa', color: '#628706' },
  ]

  for (let i = 0; i < partners.length; i++) {
    await db.partner.create({ data: { ...partners[i], order: i } })
  }
  console.log('✓ Partners seeded')

  // 10. FAQ
  const faqData = [
    { question: 'Por que Adriano Fiúza é candidato a Deputado Federal?', answer: 'Adriano Fiúza se candidata para dar voz às comunidades tradicionais de terreiro, juventude negra, população LGBTI+ e todos que historicamente foram marginalizados. Seu mandato nasce da periferia de Paranoá para transformar Brasília em uma capital mais justa e inclusiva.' },
    { question: 'Qual o número de Adriano Fiúza nas eleições?', answer: 'Adriano Fiúza é candidato pelo PSOL-DF com o número 5001. Este número carrega simbolismo: 5 representando os 5 elementos da natureza (terra, água, fogo, ar, axé), e 001 simbolizando o início de uma nova era na política brasileira.' },
    { question: 'Como posso apoiar a campanha?', answer: 'Existem várias formas de apoiar: inscreva-se como voluntário na seção Participe, compartilhe nossas propostas nas redes sociais, contribua financeiramente através do site euapoio.vc, participe dos eventos de campanha, e converse com amigos e familiares sobre nossas propostas.' },
    { question: 'Quais são as principais propostas da campanha?', answer: 'Nossa plataforma política se organiza em 5 eixos: (1) Comunidades Tradicionais de Terreiro, (2) Juventude Negra e Periferia, (3) Direitos LGBTI+ e Diversidade, (4) Cultura Afro-Brasileira como Patrimônio, e (5) Direitos Humanos e Segurança Pública. Cada eixo possui propostas concretas e executáveis.' },
    { question: 'Qual a diferença entre PSOL e os outros partidos?', answer: 'O PSOL (Partido Socialismo e Liberdade) se destaca por sua defesa intransigente dos direitos humanos, liberdade de orientação sexual e identidade de gênero, secularismo do Estado, e proteção dos territórios tradicionais. Não recebemos dinheiro de empresas, apenas de pessoas físicas.' },
    { question: 'Como funciona a doação eleitoral?', answer: 'Doações eleitorais podem ser feitas por pessoas físicas (cidadãos) através do site euapoio.vc/adrianofiuza. O valor máximo permitido por doador é de 10% dos rendimentos brutos do ano anterior. Empresas não podem doar para campanhas eleitorais.' },
  ]

  for (let i = 0; i < faqData.length; i++) {
    await db.fAQ.create({ data: { ...faqData[i], order: i } })
  }
  console.log('✓ FAQ seeded')

  // 11. Migrate existing Projects to new schema
  const projectsData = [
    { title: 'INCLUA', description: 'Projeto voltado para a promoção da inclusão social e da cidadania. Fortalece a inclusão, combate desigualdades e atua como ponte entre comunidades periféricas/tradicionais e políticas públicas.', category: 'cultura', icon: 'https://images.weserv.nl/?url=i.ibb.co/MkXVsL84/imagem-2026-07-27-201843585.png', igLink: 'https://www.instagram.com/inclua_luabranca/', credits: '', images: JSON.stringify(['https://images.weserv.nl/?url=i.ibb.co/1fcRKMV7/C772-AF38-52-E6-4825-901-B-1-D7-C0-C6-D048-C.png', 'https://images.weserv.nl/?url=i.ibb.co/x83rMXDz/303-B13-AE-2525-438-D-9-DB3-45-B5-E449-D380.png', 'https://images.weserv.nl/?url=i.ibb.co/rGG6FSy6/D9419735-CE5-E-4598-BE80-62-E5-BA770-A63.png']) },
    { title: 'AFUANA', description: 'Vivências LGBTI+ de Matriz Africana. Educação em direitos humanos, combate à LGBTfobia e ao racismo religioso.', category: 'cultura', icon: 'https://images.weserv.nl/?url=i.ibb.co/G4RbXT60/imagem-2026-07-27-201836130.png', igLink: 'https://www.instagram.com/afuana_lgbti/', credits: '', images: JSON.stringify(['https://images.weserv.nl/?url=i.ibb.co/d473SMtm/D5-F050-EE-1-AB7-47-A7-9934-A0-FC4-CD1-C25-F.png', 'https://images.weserv.nl/?url=i.ibb.co/PZ3CQrVk/4912111-A-CB3-E-41-CA-BCB3-AE71-FAF999-BA.png', 'https://images.weserv.nl/?url=i.ibb.co/XxyYt7Tc/B1-D08-B34-B506-48-C9-9997-45333-D3-BAE38.png']) },
    { title: 'Sambadeiras de Roda', description: 'Iniciativa de valorização da cultura afro-brasileira pelo samba tradicional. Preserva tradições, fortalece o protagonismo feminino.', category: 'cultura', icon: 'https://images.weserv.nl/?url=i.ibb.co/3mbbF50g/imagem-2026-07-27-201829280.png', igLink: 'https://www.instagram.com/sambadeirasderoda/', credits: '', images: JSON.stringify(['https://images.weserv.nl/?url=i.ibb.co/5XSLqK7j/B2-CB4-F89-86-AD-43-B7-8-A96-C966-C6-A12-BD7.png', 'https://images.weserv.nl/?url=i.ibb.co/1YQ6sddw/C951-A421-B584-4866-A56-B-B8-CCA9237748.png', 'https://images.weserv.nl/?url=i.ibb.co/spKTJRL4/1-CD65040-2130-4-F84-B7-F2-8-BBA44-E04-C5-C.png']) },
    { title: 'KAFUA', description: 'Projeto permanente vinculado ao coletivo, focado em fortalecimento comunitário, cultura afro-brasileira, formação social e teatro de terreiro.', category: 'cultura', icon: 'https://images.weserv.nl/?url=i.ibb.co/Z1ps36LY/imagem-2026-07-27-201850035.png', igLink: 'https://www.instagram.com/kafuateatrodeterreiro/', credits: '', images: JSON.stringify(['https://images.weserv.nl/?url=i.ibb.co/cc1KSLNX/74786142-61-E8-427-B-A867-DBDD3-E1-D1583.png', 'https://images.weserv.nl/?url=i.ibb.co/Fkhn1mZ5/27-D49-CA2-92-D1-49-B4-A5-ED-99-BBDD961-CA6.png']) },
    { title: 'Maracatu do Boiadeiro', description: 'O Maracatu do Boiadeiro Boi Brilhante resgata e valoriza a tradição cultural do maracatu, unindo a força da cultura afro-brasileira com a figura do vaqueiro nordestino.', category: 'cultura', icon: 'https://images.weserv.nl/?url=i.ibb.co/jPLZxFJL/imagem-2026-07-27-201818249.png', igLink: 'https://www.instagram.com/maracatudoboiadeiro/', credits: 'Fotos: @seven_type_beat.wav e @kilendele_', images: JSON.stringify(['https://images.weserv.nl/?url=i.ibb.co/xK3nwpZS/86-DC1175-6-A0-A-40-C0-8-A98-78323-F864647.png', 'https://images.weserv.nl/?url=i.ibb.co/TMnS2P5Y/D5760-ED7-9447-40-D0-8917-F8-C68-E40330-D.png', 'https://images.weserv.nl/?url=i.ibb.co/DfvTg06C/13-CDEEC0-27-B5-40-F9-B696-54003-F0-EEE40.png']) },
  ]

  for (let i = 0; i < projectsData.length; i++) {
    await db.project.create({ data: { ...projectsData[i], order: i } })
  }
  console.log('✓ Projects seeded')

  // 12. Other Initiatives (as SiteSetting)
  const otherInitiatives = ['Busca Folha', 'Maré Cheia', 'Tesouraria Comunitária']
  await db.siteSetting.upsert({
    where: { id: 'otherInitiatives' },
    update: { data: JSON.stringify(otherInitiatives) },
    create: { id: 'otherInitiatives', data: JSON.stringify(otherInitiatives) },
  })
  console.log('✓ Other Initiatives seeded')

  console.log('\n✅ All seed data inserted successfully!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
