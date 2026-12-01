import type { ScrollScenesByLocale } from './scene-types';

export const scrollScenes: ScrollScenesByLocale = {
  en: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "EST. 2017 · TIMOR-LESTE",
      titleLeft: "WAKE THE", titleRight: "BEANS",
      subtitle: "Original Timor-Leste coffee. From the highlands of Atsabe to your cup.",
      scrollCue: "Scroll to begin the pour"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "OUR ORIGIN STORY",
      title: "LET IT BLOOM",
      body: "Born in 2017 from a coffee farmer's son who saved up picking mangoes in Australia to return home with one vision: turning Atsabe coffee into pride, fair opportunity, and lasting prosperity for Timor-Leste.",
      metadata: "ATSABE HIGHLANDS · FAIR PRICE · FARMER-PARTNERED"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "CRAFTED WITH PURPOSE",
      title: "MAKE TIME TASTE BETTER",
      body: "Every cup we serve carries the story of our farmers, our land, and our heritage—crafted with care from highland harvest to every perfect pour.",
      cards: [
        { label: "ORIGIN", value: "Atsabe Highlands, Timor-Leste", detail: "Direct partnerships with local farming communities." },
        { label: "ROAST", value: "Specialty Precision", detail: "Upholding strict standards in sourcing, roasting, and brewing." },
        { label: "FLAVOR", value: "Authentic Timorese Heritage", detail: "Rich, balanced character reflecting the unique taste of Atsabe." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "LEADING TIMOR-LESTE COFFEE TO THE WORLD",
      title: "Experience the Pride of Atsabe",
      subtitle: "Visit our café in Dili for your daily pour, or partner with us to bring Timor-Leste specialty coffee to international markets.",
      primaryCta: { label: "Explore Our Menu", href: "/menu" },
      secondaryCta: { label: "Wholesale & Export", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · Open Daily 6:00 AM – 10:00 PM (Dili Time)"
    }
  ],
  tet: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "EST. 2017 · TIMOR-LESTE",
      titleLeft: "FANUN", titleRight: "KAFE-MUSAN",
      subtitle: "Kafe orijinál Timor-Leste. Husi foho-leten Atsabe to'o ita-nia xíkara.",
      scrollCue: "Rola ba kraik atu hahú"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "AMI-NIA ISTÓRIA",
      title: "HUSIK NIA BURAS",
      body: "Hahú iha tinan 2017 husi agrikultór kafe nia oan ida ne'ebé rai osan hodi ku'u has iha Austrália no fila mai ho vizaun ida: halo kafe Atsabe sai orgullu, oportunidade justu, no prosperidade ba Timor-Leste.",
      metadata: "FOHO-LETEN ATSABE · PRESU JUSTU · PARSERIA AGRIKULTÓR"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "SERVI HO KUIDADU",
      title: "HALO TEMPU SAI GOSTU LIU",
      body: "Kada xíkara ne'ebé ami servi lori istória husi ami-nia agrikultór, rai, no eransa—prepara ho kuidadu husi kolleita foho-leten to'o xíkara ida-idak.",
      cards: [
        { label: "ORIJEM", value: "Foho-Leten Atsabe, Timor-Leste", detail: "Parseria direta ho komunidade agrikultór lokál." },
        { label: "TORRA", value: "Presizaun Espesialidade", detail: "Mantein padraun aas iha selesaun, torra, no preparasaun." },
        { label: "SABÓR", value: "Eransa Auténtiku Timor", detail: "Sabór riku no ekilibradu ne'ebé reflete identidade Atsabe." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "LORI KAFE TIMOR-LESTE BA MUNDU",
      title: "Sente Orgullu Kafe Atsabe",
      subtitle: "Vizita ami-nia kafe iha Dili ba ita-nia xíkara loron-loron, ka halo parseria ho ami atu lori kafe spesialidade Timor-Leste ba merkadu internasionál.",
      primaryCta: { label: "Esplora Ami-nia Menu", href: "/menu" },
      secondaryCta: { label: "Parseria & Esportasaun", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · Loke Loron-Loron 06:00 – 22:00 (Oras Dili)"
    }
  ],
  pt: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "DESDE 2017 · TIMOR-LESTE",
      titleLeft: "DESPERTE OS", titleRight: "GRÃOS",
      subtitle: "Café original de Timor-Leste. Das terras altas de Atsabe para a sua chávena.",
      scrollCue: "Deslize para iniciar a extração"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "A NOSSA HISTÓRIA",
      title: "DEIXE FLORESCER",
      body: "Nascido em 2017 pelo filho de cafeicultores que poupou colhendo mangas na Austrália para regressar com uma visão: transformar o café de Atsabe em orgulho, preço justo e prosperidade duradoura para Timor-Leste.",
      metadata: "TERRAS ALTAS DE ATSABE · PREÇO JUSTO · PARCERIA COM PRODUTORES"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "PREPARADO COM PROPÓSITO",
      title: "FAÇA O TEMPO SABER MELHOR",
      body: "Cada chávena que servimos carrega a história dos nossos agricultores, da nossa terra e da nossa herança—preparada com rigor da colheita à extração perfeita.",
      cards: [
        { label: "ORIGEM", value: "Terras Altas de Atsabe, Timor-Leste", detail: "Parcerias diretas com comunidades agrícolas locais." },
        { label: "TORRA", value: "Precisão de Especialidade", detail: "Padrões elevados na seleção, torrefação e extração." },
        { label: "SABOR", value: "Herança Timorense Autêntica", detail: "Caráter rico e equilibrado que reflete o sabor único de Atsabe." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "LEVANDO O CAFÉ DE TIMOR-LESTE AO MUNDO",
      title: "Sinta o Orgulho de Atsabe",
      subtitle: "Visite a nossa cafetaria em Díli para o seu café diário ou torne-se nosso parceiro para levar o café de especialidade de Timor-Leste aos mercados globais.",
      primaryCta: { label: "Explorar o Menu", href: "/menu" },
      secondaryCta: { label: "Atacado & Exportação", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Díli · Aberto Todos os Dias 06:00 – 22:00 (Hora de Díli)"
    }
  ],
  id: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "SEJAK 2017 · TIMOR-LESTE",
      titleLeft: "BANGUNKAN", titleRight: "BIJI KOPI",
      subtitle: "Kopi asli Timor-Leste. Dari dataran tinggi Atsabe hingga ke cangkir Anda.",
      scrollCue: "Gulir untuk memulai seduhan"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "KISAH KAMI",
      title: "BIARKAN MEKAR",
      body: "Lahir pada 2017 dari anak petani kopi yang menabung dengan memetik mangga di Australia untuk pulang membawa satu visi: menjadikan kopi Atsabe sumber kebanggaan, harga adil, dan kesejahteraan bagi Timor-Leste.",
      metadata: "DATARAN TINGGI ATSABE · HARGA ADIL · MITRA PETANI"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "DIRACIK PENUH MAKNA",
      title: "BUAT WAKTU TERASA LEBIH NIKMAT",
      body: "Setiap cangkir yang kami sajikan membawa kisah petani, tanah, dan warisan kami—diracik teliti dari panen pegunungan hingga tuangan yang sempurna.",
      cards: [
        { label: "ASAL", value: "Dataran Tinggi Atsabe, Timor-Leste", detail: "Kemitraan langsung dengan komunitas petani lokal." },
        { label: "SANGRAI", value: "Presisi Kopi Spesialti", detail: "Standar tinggi dalam pemilihan biji, sangrai, dan penyeduhan." },
        { label: "RASA", value: "Warisan Autentik Timor", detail: "Karakter kaya dan seimbang yang mencerminkan cita rasa khas Atsabe." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "MEMBAWA KOPI TIMOR-LESTE KE DUNIA",
      title: "Rasakan Kebanggaan Atsabe",
      subtitle: "Kunjungi kafe kami di Dili untuk seduhan harian Anda, atau bermitralah bersama kami membawa kopi spesialti Timor-Leste ke pasar internasional.",
      primaryCta: { label: "Jelajahi Menu", href: "/menu" },
      secondaryCta: { label: "Grosir & Ekspor", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · Buka Setiap Hari 06:00 – 22:00 (Waktu Dili)"
    }
  ],
  ms: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "SEJAK 2017 · TIMOR-LESTE",
      titleLeft: "BANGKITKAN", titleRight: "BIJI KOPI",
      subtitle: "Kopi asli Timor-Leste. Dari tanah tinggi Atsabe terus ke cawan anda.",
      scrollCue: "Tatal ke bawah untuk memulakan bancuhan"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "KISAH ASAL KAMI",
      title: "BIARKAN MEKAR",
      body: "Bermula pada 2017 oleh anak petani kopi yang menabung hasil memetik mangga di Australia untuk pulang dengan satu visi: menjadikan kopi Atsabe sumber kebanggaan, harga adil, dan kemakmuran untuk Timor-Leste.",
      metadata: "TANAH TINGGI ATSABE · HARGA ADIL · RAKAN PETANI"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "DIHASILKAN DENGAN MATLAMAT",
      title: "JADIKAN MASA LEBIH NIKMAT",
      body: "Setiap cawan yang kami sajikan membawa kisah petani, tanah, dan warisan kami—disediakan dengan teliti daripada tuaian gunung hingga setiap tuangan sempurna.",
      cards: [
        { label: "ASAL", value: "Tanah Tinggi Atsabe, Timor-Leste", detail: "Kerjasama langsung bersama komuniti petani tempatan." },
        { label: "PANGGANG", value: "Ketepatan Kopi Khas", detail: "Menjaga piawaian tinggi dalam pemilihan, pemanggangan, dan bancuhan." },
        { label: "RASA", value: "Warisan Asli Timor", detail: "Rasa kaya dan seimbang yang mencerminkan keunikan Atsabe." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "MEMBAWA KOPI TIMOR-LESTE KE DUNIA",
      title: "Rasai Kebanggaan Atsabe",
      subtitle: "Kunjungi kafe kami di Dili untuk kopi harian anda, atau jalin kerjasama bersama kami membawa kopi khas Timor-Leste ke pasaran antarabangsa.",
      primaryCta: { label: "Terokai Menu Kami", href: "/menu" },
      secondaryCta: { label: "Borong & Eksport", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · Dibuka Setiap Hari 6:00 PG – 10:00 MLM (Waktu Dili)"
    }
  ],
  fil: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "MULA 2017 · TIMOR-LESTE",
      titleLeft: "GISINGIN ANG", titleRight: "MGA BUTIL",
      subtitle: "Orihinal na kape ng Timor-Leste. Mula sa kabundukan ng Atsabe hanggang sa iyong tasa.",
      scrollCue: "Mag-scroll upang simulan ang pagbuhos"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "ANG AMING KUWENTO",
      title: "HAYAANG MAMUKADKAD",
      body: "Isinilang noong 2017 mula sa anak ng magsasaka ng kape na nag-ipon sa pamimitas ng mangga sa Australia upang umuwi na may isang layunin: gawing dangal, patas na kita, at kasaganaan ang kapeng Atsabe para sa Timor-Leste.",
      metadata: "KABUNDUKAN NG ATSABE · PATAS NA PRESYO · KATUWANG NG MAGSASAKA"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "GINAWA NANG MAY LAYUNIN",
      title: "GAWING MAS MASARAP ANG ORAS",
      body: "Bawat tasang inihahain namin ay may dalang kuwento ng aming mga magsasaka, lupa, at pamana—maingat na inihanda mula ani hanggang sa bawat perpektong buhos.",
      cards: [
        { label: "PINAGMULAN", value: "Kabundukan ng Atsabe, Timor-Leste", detail: "Direktang pakikipagtulungan sa mga lokal na magsasaka." },
        { label: "SANGRANG", value: "Eksaktong Espesyalidad", detail: "Mahigpit na pamantayan sa pagpili, pag-roast, at pagtimpla." },
        { label: "LASA", value: "Tunay na Pamanang Timor", detail: "Mayaman at balanseng lasa na sumasalamin sa kakanyahan ng Atsabe." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "DINADALA ANG KAPENG TIMOR-LESTE SA MUNDO",
      title: "Damhin ang Karangalan ng Atsabe",
      subtitle: "Bisitahin ang aming kapehan sa Dili para sa iyong araw-araw na kape, o makipagtulungan sa amin upang dalhin ang espesyal na kape ng Timor-Leste sa pandaigdigang merkado.",
      primaryCta: { label: "Tingnan ang Menu", href: "/menu" },
      secondaryCta: { label: "Pakyawan at Eksport", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · Bukas Araw-araw 6:00 AM – 10:00 PM (Oras sa Dili)"
    }
  ],
  km: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "តាំងពីឆ្នាំ ២០១៧ · ទីម័រខាងកើត",
      titleLeft: "ដាស់អារម្មណ៍", titleRight: "គ្រាប់កាហ្វេ",
      subtitle: "កាហ្វេដើមពីទីម័រខាងកើត។ ពីតំបន់ខ្ពង់រាបអាតសាបេមកដល់ពែងរបស់អ្នក។",
      scrollCue: "អូសចុះក្រោមដើម្បីចាប់ផ្ដើមចាក់កាហ្វេ"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "រឿងរ៉ាវដើមកំណើតរបស់យើង",
      title: "ឱ្យក្លិនរីកសាយ",
      body: "បង្កើតឡើងនៅឆ្នាំ ២០១៧ ដោយកូនកសិករដាំកាហ្វេម្នាក់ដែលសន្សំប្រាក់ពីការបេះស្វាយនៅអូស្ត្រាលី ហើយត្រឡប់មកវិញជាមួយចក្ខុវិស័យតែមួយ៖ ប្រែក្លាយកាហ្វេអាតសាបេទៅជាមោទនភាព តម្លៃសមរម្យ និងវិបុលភាពសម្រាប់ទីម័រខាងកើត។",
      metadata: "ខ្ពង់រាបអាតសាបេ · តម្លៃសមរម្យ · ភាពជាដៃគូជាមួយកសិករ"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "ឆុងដោយគោលបំណង",
      title: "ធ្វើឱ្យពេលវេលាកាន់តែឆ្ងាញ់",
      body: "រាល់ពែងកាហ្វេដែលយើងបម្រើ សុទ្ធតែនាំមកនូវរឿងរ៉ាវរបស់កសិករ ទឹកដី និងបេតិកភណ្ឌរបស់យើង—រៀបចំយ៉ាងផ្ចិតផ្ចង់ចាប់ពីការប្រមូលផលរហូតដល់ការឆុងដ៏ល្អឥតខ្ចោះ។",
      cards: [
        { label: "ប្រភពដើម", value: "ខ្ពង់រាបអាតសាបេ ទីម័រខាងកើត", detail: "ភាពជាដៃគូផ្ទាល់ជាមួយសហគមន៍កសិករក្នុងស្រុក។" },
        { label: "ការលីង", value: "ស្តង់ដារកាហ្វេពិសេស", detail: "រក្សាស្តង់ដារខ្ពស់ក្នុងការជ្រើសរើស ការលីង និងការឆុង។" },
        { label: "រសជាតិ", value: "មរតកទីម័រពិតប្រាកដ", detail: "រសជាតិជ្រាលជ្រៅ និងមានតុល្យភាពដែលឆ្លុះបញ្ចាំងពីអត្តសញ្ញាណអាតសាបេ។" }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "នាំកាហ្វេទីម័រខាងកើតទៅកាន់ពិភពលោក",
      title: "ទទួលយកមោទនភាពនៃអាតសាបេ",
      subtitle: "អញ្ជើញមកកាន់ហាងកាហ្វេរបស់យើងនៅទីក្រុងឌីលី ឬសហការជាមួយយើងដើម្បីនាំកាហ្វេពិសេសទីម័រខាងកើតទៅកាន់ទីផ្សារអន្តរជាតិ។",
      primaryCta: { label: "មើលម៉ឺនុយរបស់យើង", href: "/menu" },
      secondaryCta: { label: "លក់ដុំ និងនាំចេញ", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · បើករៀងរាល់ថ្ងៃ 6:00 ព្រឹក – 10:00 យប់ (ម៉ោងឌីលី)"
    }
  ],
  my: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "၂၀၁၇ မှစတင်သည် · တီမောလက်စ်တေ",
      titleLeft: "ကော်ဖီစေ့များကို", titleRight: "နိုးထစေပါ",
      subtitle: "တီမောလက်စ်တေ စစ်မှန်သောကော်ဖီ။ အတ်ဆာဘေ တောင်တန်းများမှ သင့်ခွက်ထဲသို့။",
      scrollCue: "ကော်ဖီဖျော်စပ်မှု စတင်ရန် အောက်သို့ဆွဲပါ"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "ကျွန်ုပ်တို့၏ ဇာတ်လမ်း",
      title: "ရနံ့များ ပွင့်လန်းပါစေ",
      body: "၂၀၁၇ ခုနှစ်တွင် သြစတြေးလျ၌ သရက်သီးခူး၍ ငွေစုကာ ပြန်လာခဲ့သော ကော်ဖီတောင်သူ၏သားတစ်ဦးမှ စတင်ခဲ့ပြီး အတ်ဆာဘေကော်ဖီကို တီမောလက်စ်တေအတွက် ဂုဏ်ယူစရာနှင့် မျှတသောအခွင့်အလမ်းဖြစ်စေရန် ရည်မှန်းထားပါသည်။",
      metadata: "အတ်ဆာဘေ တောင်တန်း · မျှတသောဈေးနှုန်း · တောင်သူမိတ်ဖက်"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "ရည်ရွယ်ချက်ဖြင့် ဖန်တီးထားသည်",
      title: "အချိန်တိုင်းကို ပိုမိုအရသာရှိစေပါ",
      body: "ကျွန်ုပ်တို့ ဝန်ဆောင်မှုပေးသော ခွက်တိုင်းတွင် တောင်သူများ၊ မြေယာနှင့် ရိုးရာအမွေအနှစ်တို့၏ ဇာတ်လမ်းပါဝင်ပြီး တောင်ပေါ်ရိတ်သိမ်းမှုမှစ၍ ပြီးပြည့်စုံစွာ ဖျော်စပ်ထားပါသည်။",
      cards: [
        { label: "မူလဒေသ", value: "အတ်ဆာဘေ တောင်တန်း၊ တီမောလက်စ်တေ", detail: "ဒေသခံကော်ဖီတောင်သူများနှင့် တိုက်ရိုက်ပူးပေါင်းဆောင်ရွက်မှု။" },
        { label: "လှော်စပ်မှု", value: "အထူးတန်းစား တိကျမှု", detail: "ရွေးချယ်မှု၊ လှော်စပ်မှုနှင့် ဖျော်စပ်မှုတို့တွင် မြင့်မားသောစံနှုန်းများ ထိန်းသိမ်းထားသည်။" },
        { label: "အရသာ", value: "စစ်မှန်သော တီမောအမွေအနှစ်", detail: "အတ်ဆာဘေ၏ ထူးခြားသောအရသာကို ထင်ဟပ်စေသော ကြွယ်ဝမျှတသည့်အရသာ။" }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "တီမောလက်စ်တေ ကော်ဖီကို ကမ္ဘာသို့ပို့ဆောင်ခြင်း",
      title: "အတ်ဆာဘေ၏ ဂုဏ်ယူဖွယ်အရသာကို ခံစားပါ",
      subtitle: "နေ့စဉ်ကော်ဖီအတွက် ဒီလီမြို့ရှိ ကျွန်ုပ်တို့ဆိုင်သို့ လာရောက်ပါ သို့မဟုတ် နိုင်ငံတကာဈေးကွက်သို့ တင်ပို့ရန် ကျွန်ုပ်တို့နှင့် လက်တွဲပါ။",
      primaryCta: { label: "မီနူးကြည့်ရှုရန်", href: "/menu" },
      secondaryCta: { label: "လက်ကားနှင့် ပို့ကုန်", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · နေ့စဉ် 6:00 AM – 10:00 PM (ဒီလီစံတော်ချိန်)"
    }
  ],
  th: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "ตั้งแต่ปี 2017 · ติมอร์-เลสเต",
      titleLeft: "ปลุกพลัง", titleRight: "เมล็ดกาแฟ",
      subtitle: "กาแฟแท้จากติมอร์-เลสเต ส่งตรงจากยอดดอยอัตซาเบสู่แก้วของคุณ",
      scrollCue: "เลื่อนลงเพื่อเริ่มการรินกาแฟ"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "เรื่องราวต้นกำเนิดของเรา",
      title: "ปล่อยให้เบ่งบาน",
      body: "ก่อตั้งขึ้นในปี 2017 โดยลูกหลานเกษตรกรกาแฟที่เก็บออมจากการเก็บมะม่วงในออสเตรเลีย เพื่อกลับมาสานต่อวิสัยทัศน์เดียว: เปลี่ยนกาแฟอัตซาเบให้เป็นความภาคภูมิใจ ราคายุติธรรม และความมั่งคั่งที่ยั่งยืนของติมอร์-เลสเต",
      metadata: "ยอดดอยอัตซาเบ · ราคายุติธรรม · พันธมิตรเกษตรกร"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "รังสรรค์ด้วยความตั้งใจ",
      title: "เปลี่ยนเวลาให้ละมุนยิ่งขึ้น",
      body: "กาแฟทุกแก้วที่เราเสิร์ฟบรรจุเรื่องราวของเกษตรกร ผืนแผ่นดิน และมรดกของเรา—พิถีพิถันตั้งแต่การเก็บเกี่ยวบนยอดดอยจนถึงการรินที่สมบูรณ์แบบ",
      cards: [
        { label: "แหล่งกำเนิด", value: "ยอดดอยอัตซาเบ ติมอร์-เลสเต", detail: "ร่วมมือโดยตรงกับชุมชนเกษตรกรท้องถิ่น" },
        { label: "การคั่ว", value: "ความแม่นยำระดับสเปเชียลตี้", detail: "รักษามาตรฐานสูงสุดในการคัดสรร คั่ว และชง" },
        { label: "รสชาติ", value: "มรดกแท้แห่งติมอร์", detail: "เข้มข้น กลมกล่อม สะท้อนเอกลักษณ์เฉพาะตัวของอัตซาเบ" }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "นำกาแฟติมอร์-เลสเตสู่เวทีโลก",
      title: "สัมผัสความภาคภูมิใจแห่งอัตซาเบ",
      subtitle: "แวะมาดื่มกาแฟแก้วโปรดที่คาเฟ่ของเราในดิลี หรือร่วมเป็นพันธมิตรเพื่อส่งต่อกาแฟสเปเชียลตี้ติมอร์-เลสเตสู่ตลาดโลก",
      primaryCta: { label: "สำรวจเมนูของเรา", href: "/menu" },
      secondaryCta: { label: "ค้าส่งและส่งออก", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · เปิดทุกวัน 06:00 – 22:00 น. (เวลาดิลี)"
    }
  ],
  lo: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "ຕັ້ງແຕ່ປີ 2017 · ຕີມໍ-ເລສເຕ",
      titleLeft: "ປຸກພະລັງ", titleRight: "ເມັດກາເຟ",
      subtitle: "ກາເຟແທ້ຈາກຕີມໍ-ເລສເຕ. ຈາກພູພຽງອັດຊາເບສູ່ຈອກຂອງທ່ານ.",
      scrollCue: "ເລື່ອນລົງເພື່ອເລີ່ມການຊົງ"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "ເລື່ອງລາວຂອງພວກເຮົາ",
      title: "ປ່ອຍໃຫ້ເບັ່ງບານ",
      body: "ກໍ່ຕັ້ງໃນປີ 2017 ໂດຍລູກຊາວກະສິກອນກາເຟທີ່ທ້ອນເງິນຈາກການເກັບໝາກມ່ວງຢູ່ອົດສະຕາລີ ເພື່ອກັບມາສ້າງວິໄສທັດດຽວ: ປ່ຽນກາເຟອັດຊາເບໃຫ້ເປັນຄວາມພາກພູມໃຈ, ລາຄາທີ່ເປັນທຳ ແລະ ຄວາມຈະເລີນຮຸ່ງເຮືອງແກ່ຕີມໍ-ເລສເຕ.",
      metadata: "ພູພຽງອັດຊາເບ · ລາຄາເປັນທຳ · ຄູ່ຮ່ວມງານຊາວກະສິກອນ"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "ປຸງແຕ່ງດ້ວຍຄວາມຕັ້ງໃຈ",
      title: "ເຮັດໃຫ້ທຸກເວລາແຊບຍິ່ງຂຶ້ນ",
      body: "ທຸກຈອກທີ່ພວກເຮົາບໍລິການລ້ວນແຕ່ບັນຈຸເລື່ອງລາວຂອງຊາວກະສິກອນ, ຜືນແຜ່ນດິນ ແລະ ມໍລະດົກຂອງພວກເຮົາ—ພິຖີພິຖັນຕັ້ງແຕ່ການເກັບກ່ຽວຈົນເຖິງທຸກຢົດທີ່ສົມບູນແບບ.",
      cards: [
        { label: "ແຫຼ່ງກຳເນີດ", value: "ພູພຽງອັດຊາເບ, ຕີມໍ-ເລສເຕ", detail: "ຮ່ວມມືໂດຍກົງກັບຊຸມຊົນຊາວກະສິກອນທ້ອງຖິ່ນ." },
        { label: "ການຂົ້ວ", value: "ຄວາມລະອຽດລະດັບພິເສດ", detail: "ຮັກສາມາດຕະຖານສູງໃນການຄັດເລືອກ, ການຂົ້ວ ແລະ ການຊົງ." },
        { label: "ລົດຊາດ", value: "ມໍລະດົກແທ້ແຫ່ງຕີມໍ", detail: "ລົດຊາດເຂັ້ມຂຸ້ນ ແລະ ກົມກ່ອມທີ່ສະທ້ອນເອກະລັກຂອງອັດຊາເບ." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "ນຳກາເຟຕີມໍ-ເລສເຕສູ່ໂລກ",
      title: "ສຳຜັດຄວາມພາກພູມໃຈແຫ່ງອັດຊາເບ",
      subtitle: "ແວ່ມາຮ້ານກາເຟຂອງພວກເຮົາໃນດີລີ ຫຼື ຮ່ວມມືກັບພວກເຮົາເພື່ອນຳກາເຟພິເສດຕີມໍ-ເລສເຕສູ່ຕະຫຼາດສາກົນ.",
      primaryCta: { label: "ເບິ່ງເມນູຂອງພວກເຮົາ", href: "/menu" },
      secondaryCta: { label: "ຂາຍສົ່ງ ແລະ ສົ່ງອອກ", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · ເປີດທຸກວັນ 06:00 – 22:00 (ເວລາດີລີ)"
    }
  ],
  vi: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "TỪ NĂM 2017 · TIMOR-LESTE",
      titleLeft: "ĐÁNH THỨC", titleRight: "HẠT CÀ PHÊ",
      subtitle: "Cà phê nguyên bản Timor-Leste. Từ vùng cao nguyên Atsabe đến tách cà phê của bạn.",
      scrollCue: "Cuộn xuống để bắt đầu chiết xuất"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "CÂU CHUYỆN KHỞI NGUỒN",
      title: "ĐỂ HƯƠNG NỞ RỘ",
      body: "Ra đời năm 2017 từ người con nông dân trồng cà phê đã tiết kiệm từng đồng qua công việc hái xoài ở Úc để trở về với một tầm nhìn: đưa cà phê Atsabe thành niềm tự hào, giá trị công bằng và sự thịnh vượng cho Timor-Leste.",
      metadata: "CAO NGUYÊN ATSABE · GIÁ CÔNG BẰNG · ĐỒNG HÀNH CÙNG NÔNG DÂN"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "CHẾ TÁC BẰNG TÂM HUYẾT",
      title: "LÀM THỜI GIAN THÊM ĐẬM ĐÀ",
      body: "Mỗi tách cà phê chúng tôi phục vụ mang theo câu chuyện của người nông dân, vùng đất và di sản—được chăm chút tỉ mỉ từ vụ mùa cao nguyên đến từng dòng rót hoàn hảo.",
      cards: [
        { label: "NGUỒN GỐC", value: "Cao nguyên Atsabe, Timor-Leste", detail: "Hợp tác trực tiếp với cộng đồng nông dân địa phương." },
        { label: "RANG XAY", value: "Chuẩn Mực Đặc Sản", detail: "Giữ vững tiêu chuẩn cao trong tuyển chọn, rang và pha chế." },
        { label: "HƯƠNG VỊ", value: "Di Sản Timor Đích Thực", detail: "Đậm đà, cân bằng, phản ánh trọn vẹn bản sắc độc đáo của Atsabe." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "ĐƯA CÀ PHÊ TIMOR-LESTE RA THẾ GIỚI",
      title: "Cảm Nhận Niềm Tự Hào Atsabe",
      subtitle: "Ghé thăm quán cà phê của chúng tôi tại Dili để thưởng thức mỗi ngày, hoặc hợp tác đưa cà phê đặc sản Timor-Leste vươn ra thị trường quốc tế.",
      primaryCta: { label: "Khám Phá Thực Đơn", href: "/menu" },
      secondaryCta: { label: "Bán Sỉ & Xuất Khẩu", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · Mở Cửa Hàng Ngày 6:00 – 22:00 (Giờ Dili)"
    }
  ],
  ko: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "EST. 2017 · 동티모르",
      titleLeft: "원두를", titleRight: "깨우다",
      subtitle: "동티모르 오리지널 스페셜티 커피. 아차베 고산지대에서 당신의 잔까지.",
      scrollCue: "스크롤하여 추출을 시작하세요"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "우리의 시작",
      title: "향기가 피어나게",
      body: "2017년, 호주 망고 농장에서 일하며 모은 자금으로 고향에 돌아온 커피 농부의 아들이 하나의 비전으로 시작했습니다. 아차베 커피를 동티모르의 자부심과 공정한 기회, 지속 가능한 번영으로 이끄는 여정입니다.",
      metadata: "아차베 고산지대 · 공정 가격 · 농부 파트너십"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "진심을 담은 한 잔",
      title: "시간을 더 깊은 맛으로",
      body: "우리가 내어드리는 모든 잔에는 농부와 대지, 그리고 동티모르의 유산이 담겨 있습니다. 고산지대 수확부터 완벽한 푸어링까지 정성을 다해 빚어냅니다.",
      cards: [
        { label: "원산지", value: "동티모르 아차베 고산지대", detail: "현지 커피 농가 커뮤니티와의 직접 파트너십." },
        { label: "로스팅", value: "스페셜티 정밀 공법", detail: "생두 선별, 로스팅, 추출 전 과정의 엄격한 품질 기준." },
        { label: "풍미", value: "동티모르 본연의 유산", detail: "아차베 특유의 깊고 균형 잡힌 아로마와 풍미." }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "동티모르 커피를 세계로",
      title: "아차베의 자부심을 경험하세요",
      subtitle: "딜리 매장에서 매일의 완벽한 한 잔을 만나보시거나, 동티모르 스페셜티 커피를 세계 시장에 함께 알릴 파트너가 되어주세요.",
      primaryCta: { label: "메뉴 살펴보기", href: "/menu" },
      secondaryCta: { label: "도매 및 수출 문의", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · 매일 운영 06:00 – 22:00 (딜리 현지 시간)"
    }
  ],
  ja: [
    {
      sceneOrder: 1, startPercent: 0, endPercent: 25, alignment: "split",
      eyebrow: "2017年創業 · 東ティモール",
      titleLeft: "豆を", titleRight: "目覚めさせる",
      subtitle: "東ティモール本来のコーヒー。アツァベ高地から、あなたの一杯へ。",
      scrollCue: "スクロールして抽出を始める"
    },
    {
      sceneOrder: 2, startPercent: 25, endPercent: 55, alignment: "left",
      eyebrow: "私たちの物語",
      title: "香りを咲かせる",
      body: "2017年、オーストラリアでのマンゴー収穫で資金を蓄え帰国したコーヒー農家の息子が、一つの志から創業しました。アツァベのコーヒーを東ティモールの誇りと公正な機会、そして持続可能な繁栄へと繋ぐ挑戦です。",
      metadata: "アツァベ高地 · 公正な取引 · 農家とのパートナーシップ"
    },
    {
      sceneOrder: 3, startPercent: 55, endPercent: 85, alignment: "right",
      eyebrow: "想いを込めた一杯",
      title: "時間をより味わい深く",
      body: "私たちが届ける一杯には、生産者、大地、そして受け継がれた伝統の物語が宿っています。高地での収穫から完璧な一滴まで、丁寧に仕立てています。",
      cards: [
        { label: "産地", value: "東ティモール・アツァベ高地", detail: "地域のコーヒー農家コミュニティとの直接提携。" },
        { label: "焙煎", value: "スペシャルティの精密さ", detail: "厳選・焙煎・抽出のすべてで高い品質基準を徹底。" },
        { label: "風味", value: "東ティモール本来の個性", detail: "アツァベならではの豊かなコクと調和のとれた味わい。" }
      ]
    },
    {
      sceneOrder: 4, startPercent: 85, endPercent: 100, alignment: "center",
      eyebrow: "東ティモールのコーヒーを世界へ",
      title: "アツァベの誇りを一杯に",
      subtitle: "ディリのカフェで毎日の特別な一杯をお楽しみください。東ティモールのスペシャルティコーヒーを世界市場へ届けるパートナーシップも承っています。",
      primaryCta: { label: "メニューを見る", href: "/menu" },
      secondaryCta: { label: "卸売・輸出のご案内", href: "/business" },
      infoBar: "Rua Presidente Nicolau Lobato, Dili · 毎日営業 6:00 – 22:00 (ディリ時間)"
    }
  ]
};
