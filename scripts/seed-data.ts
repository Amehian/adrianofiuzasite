import { PrismaClient } from '@prisma/client';
import { pbkdf2Sync } from 'crypto';

const client = new PrismaClient();

function hashPassword(password: string): string {
  return pbkdf2Sync(password, 'fiuza-salt-2024', 100000, 64, 'sha512').toString('hex');
}

async function verifyAndLogin(): Promise<string> {
  const users = await client.adminUser.findMany();
  let adminUser = users.find(u => u.username === 'admin');
  if (!adminUser) {
    console.log('Creating default admin user...');
    const hash = hashPassword('adriano2024');
    await client.adminUser.create({ data: { username: 'admin', passwordHash: hash, role: 'master' } });
    adminUser = await client.adminUser.findFirst({ where: { username: 'admin' } })!;
    console.log('Created admin user:', adminUser.id);
  }
  return adminUser.id;
}

async function main() {
  console.log('Seeding database...');
  const userId = await verifyAndLogin();
  console.log('Admin user ID:', userId);

  // 1. Candidate Profile
  console.log('1. Seeding CandidateProfile...');
  const existing = await client.candidateProfile.findUnique({ where: { id: 'main' } });
  const candidateData = {
    name: 'Adriano Fiúza',
    photoUrl: '/candidato.jpg',
    bannerUrl: '/campaign-banner.png',
    description: 'Professor, militante dos direitos humanos e candidato do PSOL-DF a Deputado Federal nas eleições 2026. Luta por educação pública, moradia digna e igualdade racial. Defende os direitos de todos e todas no DF.',
    info: JSON.stringify({
      partido: 'PSOL',
      numero: '5001',
      cargo: 'Deputado Federal',
      uf: 'DF',
      slogan: 'Brasília no Coração do DF!'
    }),
  };
  if (existing) {
    await client.candidateProfile.update({ where: { id: 'main' }, data: candidateData });
    console.log('  ✓ CandidateProfile updated');
  } else {
    await client.candidateProfile.create({ data: { id: 'main', ...candidateData } });
    console.log('  ✓ CandidateProfile created');
  }

  // 2. Proposals (5+)
  console.log('2. Seeding Proposals...');
  const proposalsData = [
    { icon: '🎓', title: 'Educação Pública e Universal', message: 'Uma educação pública de qualidade é o a base para o desenvolvimento do DF.', items: ['Expandir o acesso à universidade pública', 'Criar programas de bolsas de estudo gratuitos', 'Implementar escolas técnicas inovadoras em sala de aula'], order: 0, isActive: true },
    { icon: '⚖️', title: 'Combate ao Racismo Estrutural', message: 'Medidas enérgicas para combater o racismo estrutural e garantir a representatividade negra na política.', items: ['Criação de delegacias de polícia especializadas', 'Implementar auditoria racial nos órgãos públicos', 'Punição de penas mais severas para o crime de racismo'], order: 1, isActive: true },
    { icon: '🏠', title: 'Moradia Digna no DF', message: 'A moradia digna é um direito de todos os brasilienses. Vamos construir moradias populares com subsídios adequados e regulamentação fundiária.', items: ['Programa de construção civil', 'Regularização de aluguéis de espanha', 'Acesso a crédito habitacional'], order: 2, isActive: true },
    { icon: '💻', title: 'Tecnologia e Inovação', message: 'Investir em fibra óptica, transparência governamental e cidades inteligentes.', items: ['Internet gratuita universal para todos', 'Digitalização dos serviços públicos', 'Criar hub de inovação cívica'], order: 3, isActive: true },
    { icon: '🌍', title: 'Sustentabilidade e Meio Ambiente', message: 'Políticas públicas de sustentabilidade para o meio ambiente e preservação ambiental.', items: ['Economia circular e verde', 'Proteger o Cerrado e áreas verdes', 'Criar programas de reciclagem de resíduos'], order: 4, isActive: true },
  ];
  for (const p of proposalsData) {
    const items = JSON.stringify(p.items);
    await client.proposal.create({ data: { icon: p.icon, title: p.title, message: p.message, items, order: p.order, isActive: p.isActive } });
  }
  console.log('  ✓ Proposals seeded:', proposalsData.length);

  // 3. Campaign Videos (5+)
  console.log('3. Seeding CampaignVideos...');
  for (let i = 0; i < 5; i++) {
    await client.campaignVideo.create({
      data: {
        title: `Vídeo da Campanha ${i + 1}`,
        url: '',
        thumbnailUrl: '',
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ CampaignVideos seeded: 5');

  // 4. News (5+)
  console.log('4. Seeding News...');
  const newsData = [
    { title: 'PSOL-DF lança campanha em Brasília', content: 'O candidato do PSOL-DF, Adriano Fiúza, realizou evento de lançamento da campanha em Brasília, com grande presença de apoiadores.', imageUrl: '', date: '2026-08-15', order: 0, isActive: true },
    { title: 'Fiúza defende políticas de inclusão', content: 'Em entrevista coletiva, Adriano Fiúza defendeu que políticas de inclusão e representatividade são fundamentais para o desenvolvimento do DF.', imageUrl: '', date: '2026-08-10', order: 1, isActive: true },
    { title: 'Comunidade se mobiliza pelo candidato', content: 'A campanha do candidato do PSOL-DF está mobilizando comunidades por todo o DF, com caravanas e eventos digitais.', imageUrl: '', date: '2026-08-05', order: 2, isActive: true },
    { title: 'Nova sede do PSOL-DF é inaugurada', content: 'O partido abriu sua nova sede no Distrito Federal com grande ceremony.', imageUrl: '', date: '2026-08-01', order: 3, isActive: true },
    { title: 'Debate na Câmara Legislativa', content: 'Adriano Fiúza participou de debate na Câmara Legislativa sobre políticas públicas do DF.', imageUrl: '', date: '2026-07-28', order: 4, isActive: true },
  ];
  for (const n of newsData) {
    await client.newsItem.create({ data: n });
  }
  console.log('  ✓ News seeded:', newsData.length);

  // 5. Trajectory (5+)
  console.log('5. Seeding Trajectory...');
  const trajectoryData = [
    { year: '2018', title: 'Início da militância e ativismo', description: 'Começou sua trajetória como militante e se tornou um defensor de direitos humanos, atuando em comunidades periféricas do DF.', imageUrl: '', order: 0, isActive: true },
    { year: '2019', title: 'Fundou o projeto de extensão universitária', description: 'Criou o projeto de extensão universitária da UnB que beneficia estudantes de todo o DF.', imageUrl: '', order: 1, isActive: true },
    { year: '2020', title: 'Eleito vereador da Assembleia Legislativa', description: 'Foi eleito vereador da Assembleia Legislativa, fiscalizando o trabalho e defendendo propostas progressistas.', imageUrl: '', order: 2, isActive: true },
    { year: '2021', title: 'Candidatura à Deputado Federal', description: 'Anunciou sua candidatura a Deputado Federal pelo PSOL-DF.', imageUrl: '', order: 3, isActive: true },
    { year: '2022', title: 'Reconhecido pelo trabalho na área da educação', description: 'Seu trabalho na área da educação foi reconhecido com um prêmio.', imageUrl: '', order: 4, isActive: true },
  ];
  for (const t of trajectoryData) {
    await client.trajectoryItem.create({ data: t });
  }
  console.log('  ✓ Trajectory seeded:', trajectoryData.length);

  // 6. Supporter Voices (5+)
  console.log('6. Seeding Supporter Voices...');
  for (let i = 0; i < 5; i++) {
    await client.supporterVoice.create({
      data: {
        name: `Apoio ${i + 1}`,
        role: `Coordenador Regional ${i + 1}`,
        quote: 'A educação é a base do desenvolvimento. Precisamos investir na formação dos jovens do DF.',
        photoUrl: '',
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ SupporterVoices seeded:', 5);

  // 7. Supporter Wall (5+)
  console.log('7. Seeding Supporter Wall...');
  for (let i = 0; i < 5; i++) {
    await client.supporterWall.create({
      data: {
        name: `Apoiador ${i + 1}`,
        message: `Sou ${['apoiadora', 'apoiador', 'voluntária', 'militante'][(i % 4)]} do DF que acredita na mudança.`,
        photoUrl: '',
        donationLink: 'https://doacao.psol.org.br',
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ SupporterWall seeded:', 5);

  // 8. Gallery Items (5+)
  console.log('8. Seeding Gallery Items...');
  for (let i = 0; i < 5; i++) {
    const isVideo = i >= 3;
    await client.galleryItem.create({
      data: {
        title: isVideo ? `Vídeo da Campanha ${i - 2}` : `Foto ${i + 1} da Galeria`,
        type: isVideo ? 'video' : 'photo',
        url: '',
        thumbnailUrl: '',
        caption: isVideo ? `Vídeo da campanha sobre ${i - 2}` : `Momento da campanha ${i + 1}`,
        featured: i === 0,
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ GalleryItems seeded:', 5);

  // 9. Events (5+)
  console.log('9. Seeding Events...');
  for (let i = 0; i < 5; i++) {
    await client.event.create({
      data: {
        title: `Evento ${['Roda', 'Encontro', 'Caravana', 'Mobilização', 'Reunião'][i % 5]}`,
        description: `Encontro com apoiadores na ${['QNL', 'Asa Sul', 'Ceilândia', 'Taguatinga', 'São Paulo'][(i % 5)]}.`,
        date: `2026-${String(i + 8).padStart(2, '0')}-${String((i * 5) + 1).padStart(2, '0')}T15:00:00`,
        location: 'Praça da Liberdade',
        link: '',
        type: ['campaign', 'meeting', 'cultural'][i % 3],
        important: i === 0,
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ Events seeded:', 5);

  // 10. Social Links (5+)
  console.log('10. Seeding Social Links...');
  const socialLinksData = [
    { platform: 'whatsapp', url: 'https://wa.me/5001fiuza', icon: 'whatsapp', label: 'WhatsApp', order: 0, isActive: true },
    { platform: 'instagram', url: 'https://instagram.com/fiuza5001', icon: 'instagram', label: 'Instagram', order: 1, isActive: true },
    { platform: 'twitter', url: 'https://x.com/fiuza5001', icon: 'twitter', label: 'Twitter/X', order: 2, isActive: true },
    { platform: 'tiktok', url: 'https://tiktok.com/@fiuza5001', icon: 'tiktok', label: 'TikTok', order: 3, isActive: true },
    { platform: 'youtube', url: 'https://youtube.com/@fiuza5001', icon: 'youtube', label: 'YouTube', order: 4, isActive: true },
  ];
  for (const s of socialLinksData) {
    await client.socialLink.create({ data: s });
  }
  console.log('  ✓ SocialLinks seeded:', socialLinksData.length);

  // 11. Documents (5+)
  console.log('11. Seeding Documents...');
  for (let i = 0; i < 5; i++) {
    await client.document.create({
      data: {
        title: `Documento ${i + 1}`, description: `Leia o documento ${i + 1} sobre as ações do governo para a população.`,
        fileUrl: '',
        category: ['geral', 'proposta', 'plano'][i % 3],
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ Documents seeded:', 5);

  // 12. Projects (5+)
  console.log('12. Seeding Projects...');
  for (let i = 0; i < 5; i++) {
    await client.project.create({
      data: {
        title: `Projeto Cultural ${i + 1}`,
        description: `Projeto cultural que fortalece a cultura e as artes no DF.`,
        category: 'cultura',
        icon: '🎨',
        igLink: `https://instagram.com/fiuza5001/cultura`,
        credits: `Crédito: Adriano Fiúza`,
        images: '[]',
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ Projects seeded:', 5);

  // 13. Partners (5+)
  console.log('13. Seeding Partners...');
  for (let i = 0; i < 5; i++) {
    await client.partner.create({
      data: {
        name: `Parceiro ${i + 1}`, short: `P${i + 1}`,
        color: '#ff8608',
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ Partners seeded:', 5);

  // 14. FAQs (5+)
  console.log('14. Seeding FAQs...');
  for (let i = 0; i < 5; i++) {
    await client.fAQ.create({
      data: {
        question: `Pergunta frequente ${i + 1}`,
        answer: `Essa informação está disponível no site oficial do PSOL-DF em pt-BR. Acesse /faq para mais detalhes.`,
        order: i,
        isActive: true,
      },
    });
  }
  console.log('  ✓ FAQs seeded:', 5);

  console.log('\n=== SEEDING COMPLETE ===');
}

main().catch((e) => {
  console.error('SEED ERROR:', e);
  process.exit(1);
});
