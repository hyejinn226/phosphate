/* =========================================================
   콘텐츠 데이터 — 문구와 사진 경로는 여기서만 고치면 됩니다.
   (모든 문구는 임시입니다. 사실 확인 후 수정하세요.)
   ========================================================= */
window.SITE = {

  /* 2-1. 모로코 소개 (◀ ▶ 로 넘김) — top: 위 가운데 문구, body: 오른쪽 아래 설명, <br> = 줄바꿈 */
  morocco: [
    {
      image: 'assets/images/morocco/01.jpg',
      alt: 'Sand dunes of the Moroccan Sahara',
      top: 'You might not notice it every day,<br>but phosphate is everywhere around us!<br>From nourishing crops to fueling essential industrial processes,<br>this natural resource is key to keeping the world growing.',
      body: "Morocco sits on roughly two-thirds of the world's known phosphate rock reserves,<br>and that single fact shapes its economy,<br>its diplomacy and part of the world's food supply.<br>According to the U.S. Geological Survey,<br>Morocco and Western Sahara hold about 50 billion tonnes of the world's<br>estimated 74 billion tonnes of reserves."
    },
    {
      image: 'assets/images/morocco/02.jpg',
      alt: 'Atlas Mountains',
      top: 'Between the Atlantic and the Sahara,<br>Morocco is a land of mountains, plains and desert.',
      body: 'The Atlas Mountains cross the country from southwest to northeast,<br>separating the fertile coastal plains<br>from the dry plateaus and dunes of the south.'
    },
    {
      image: 'assets/images/morocco/03.jpg',
      alt: 'Phosphate plateau',
      top: 'Beneath the plateaus lies<br>the white gold of Morocco.',
      body: 'Ancient seas once covered these lands.<br>Over millions of years their sediments turned<br>into the thick phosphate layers mined today.'
    },
    {
      image: 'assets/images/morocco/04.jpg',
      alt: 'Atlantic port',
      top: 'From the mines to the ocean,<br>and on to the rest of the world.',
      body: 'Phosphate rock and fertilizers leave Moroccan ports<br>for farms across Africa, Europe, the Americas and Asia.',
      fit: 'contain', bg: '#0d0d0d'   // 지구본이 잘리지 않게 전체 표시 (사진 배경이 검정이라 자연스럽게 이어짐)
    }
  ],

  /* 3. 카드뉴스 (점 개수 = 항목 개수) */
  resource: [
    {
      image: 'assets/images/resource/01.jpg',
      alt: 'Khouribga open-pit phosphate mine',
      text: "Khouribga is the largest and oldest deposit in the country,<br>alone accounting for nearly 70% of Morocco's phosphate production.<br>Further south, the Benguerir and Youssoufia fields"
    },
    {
      image: 'assets/images/resource/02.jpg',
      alt: 'Benguerir mine',
      text: 'Benguerir hosts one of the newest open-pit mines,<br>developed alongside a research campus<br>dedicated to sustainable mining.'
    },
    {
      image: 'assets/images/resource/03.jpg',
      alt: 'Youssoufia mine',
      text: 'Youssoufia, mined since the 1930s,<br>supplies the chemical complex of Safi<br>on the Atlantic coast.'
    },
    {
      image: 'assets/images/resource/04.jpg',
      alt: 'Bou Craa conveyor',
      text: 'In the south, Bou Craa sends its ore to the sea<br>on a conveyor belt more than 100 km long.'
    },
    {
      image: 'assets/images/resource/05.jpg',
      alt: 'Jorf Lasfar industrial port',
      text: 'Jorf Lasfar is one of the largest<br>phosphate processing hubs in the world.'
    }
  ],

  /* 4. 채굴 과정 4단계 (icon: mining | refining | transport | processing) */
  process: [
    {
      icon: 'mining',
      ko: '채굴',
      name: 'Extraction',
      image: 'assets/images/process/01.jpg',
      text: 'Phosphate rock is extracted from vast open-pit mines. The overburden is removed and the ore layers are dug out bench by bench.'
    },
    {
      icon: 'refining',
      ko: '정제',
      name: 'Beneficiation',
      image: 'assets/images/process/02.jpg',
      text: 'The raw ore is screened, washed and floated to remove clay and sand, raising the phosphate concentration.'
    },
    {
      icon: 'transport',
      ko: '이송',
      name: 'Transport',
      image: 'assets/images/process/03.jpg',
      text: 'Long conveyor belts, railways and slurry pipelines carry the concentrate from the mines to the coastal plants.'
    },
    {
      icon: 'processing',
      ko: '가공',
      name: 'Processing',
      image: 'assets/images/process/04.jpg',
      text: 'At chemical complexes on the coast, the rock is turned into phosphoric acid and fertilizers for markets around the world.'
    }
  ],

  /* 5. 가공 과정 갤러리 (사진 클릭 → 모달) */
  processing: [
    {
      image: 'assets/images/gallery/01.jpg',
      title: 'Crushing & Screening',
      text: 'Mined rock is crushed and sorted by size so that each fraction can be treated in the most efficient way.'
    },
    {
      image: 'assets/images/gallery/02.jpg',
      title: 'Washing & Flotation',
      text: 'Water and flotation reagents separate the phosphate grains from clay, silica and other impurities.'
    },
    {
      image: 'assets/images/gallery/03.jpg',
      title: 'Drying & Calcination',
      text: 'The concentrate is dried, and sometimes heated, to remove moisture and organic matter before chemical treatment.'
    },
    {
      image: 'assets/images/gallery/04.jpg',
      title: 'Phosphoric Acid',
      text: 'Reacting the rock with sulfuric acid produces phosphoric acid — the base of most phosphate fertilizers and industrial products.'
    },
    {
      image: 'assets/images/gallery/05.jpg',
      title: 'Fertilizer Granulation',
      text: 'Phosphoric acid is combined with ammonia and granulated into fertilizers such as DAP and MAP, ready for export.'
    }
  ]
};
