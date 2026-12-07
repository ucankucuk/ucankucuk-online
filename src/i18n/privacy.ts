import type { Locale } from "./ui";

/** Privacy notice shown in the footer dialog. Keep both languages in step. */
export const privacy: Record<Locale, { title: string; updated: string; body: [string, string][] }> =
  {
    en: {
      title: "Privacy and cookies",
      updated: "Last updated: 7 December 2026",
      body: [
        [
          "Controller",
          "This site is the personal portfolio of Utku Can Küçük. Personal data is processed under Turkey’s Personal Data Protection Law (KVKK, No. 6698) and, where applicable, the EU General Data Protection Regulation (GDPR). You can send questions through the contact form.",
        ],
        [
          "Contact form",
          "When you submit the form, your name, email address and message are forwarded to me by email through Web3Forms. Web3Forms states that it does not store submission content and deletes server logs about every two months; its servers are in the United States. This data is used only to reply to you and is kept for at most 12 months after the conversation ends. Legal basis: your request to be contacted and your consent (submitting the form).",
        ],
        [
          "Analytics",
          "PostHog (EU servers in Frankfurt) is used to understand how the site is used. If you accept, it collects pages viewed, clicks and scroll movement (heatmaps), CV download and form submission events, and technical details such as browser, device type and approximate location (country/city). No session recording is made. Data is kept for at most 12 months. Analytics starts only if you accept in the banner at the bottom of the page; if you do not, no analytics data is sent and no cookie is set. What you write in the contact form is never sent to analytics. You can withdraw consent at any time with the “Cookie preferences” link at the bottom of the page.",
        ],
        [
          "Hosting",
          "The site is hosted on GitHub Pages. When you load a page, GitHub may keep technical logs such as your IP address for security and operations, under GitHub’s own privacy policy.",
        ],
        [
          "CV file",
          "The contact details in the downloadable PDF CV are shared deliberately by me for professional contact. Please do not use them for marketing or bulk messages.",
        ],
        [
          "Your rights",
          "Under Article 11 of KVKK and the GDPR you have the right to know whether your data is processed, to request access, correction or deletion, to object to processing and to withdraw consent. Send requests through the contact form; you will get an answer within 30 days. You can also complain to the Turkish Personal Data Protection Authority or the data protection authority in your country.",
        ],
        [
          "International transfers",
          "Because Web3Forms (US) and GitHub (US) are used, some data may be transferred abroad. Submitting the form means you consent to this transfer.",
        ],
      ],
    },
    tr: {
      title: "Gizlilik ve çerezler",
      updated: "Son güncelleme: 7 Aralık 2026",
      body: [
        [
          "Veri sorumlusu",
          "Bu site Utku Can Küçük’ün kişisel portfolyosudur. Kişisel verileriniz 6698 sayılı KVKK ve uygulanabildiği ölçüde AB Genel Veri Koruma Tüzüğü (GDPR) kapsamında işlenir. Sorularınızı iletişim formundan iletebilirsiniz.",
        ],
        [
          "İletişim formu",
          "Formu gönderdiğinizde adınız, e-posta adresiniz ve mesajınız Web3Forms aracılığıyla bana e-posta olarak iletilir. Web3Forms gönderilen içeriği saklamadığını, sunucu kayıtlarını ise yaklaşık iki ayda bir sildiğini belirtmektedir; sunucuları ABD’dedir. Bu veriler yalnızca mesajınıza yanıt vermek için kullanılır ve yazışma bittikten sonra en fazla 12 ay saklanır. Hukuki dayanak: talebiniz üzerine iletişim kurulması ve açık rızanız (formu göndermeniz).",
        ],
        [
          "Ziyaretçi analitiği",
          "Sitenin nasıl kullanıldığını anlamak için PostHog (AB, Frankfurt sunucuları) kullanılır. Onay verirseniz görüntülenen sayfalar, tıklamalar ve kaydırma hareketleri (ısı haritası), CV indirme ve form gönderme olayları ile tarayıcı, cihaz türü ve yaklaşık konum (ülke/şehir) gibi teknik bilgiler toplanır. Oturum kaydı yapılmaz. Veriler en fazla 12 ay saklanır. Analitik yalnızca alt kısımdaki banttan onay verirseniz başlar; onay vermezseniz hiçbir analitik verisi gönderilmez ve çerez yazılmaz. İletişim formuna yazdıklarınız analitiğe hiçbir zaman gönderilmez. Onayınızı istediğiniz zaman sayfanın altındaki “Çerez tercihleri” bağlantısından geri alabilirsiniz.",
        ],
        [
          "Barındırma",
          "Site GitHub Pages üzerinde barındırılır. Sayfayı açtığınızda GitHub, güvenlik ve işletim amacıyla IP adresiniz gibi teknik kayıtları tutabilir. Bu işleme GitHub’ın kendi gizlilik politikası uygulanır.",
        ],
        [
          "CV dosyası",
          "İndirilebilir PDF CV’deki iletişim bilgileri benim tarafımdan, iş bağlantıları kurmak amacıyla bilerek paylaşılmıştır. Bu bilgileri pazarlama veya toplu iletişim amacıyla kullanmayınız.",
        ],
        [
          "Haklarınız",
          "KVKK’nın 11. maddesi ve GDPR kapsamında verilerinizin işlenip işlenmediğini öğrenme, bilgi isteme, düzeltme, silme, işlemeye itiraz etme ve rızanızı geri alma haklarına sahipsiniz. Taleplerinizi iletişim formundan iletebilirsiniz; en geç 30 gün içinde yanıtlanır. Ayrıca Kişisel Verileri Koruma Kurulu’na veya bulunduğunuz ülkenin veri koruma otoritesine başvurabilirsiniz.",
        ],
        [
          "Yurt dışına aktarım",
          "Web3Forms (ABD) ve GitHub (ABD) kullanımı nedeniyle bazı veriler yurt dışına aktarılabilir. Formu göndermeniz bu aktarıma açık rızanız anlamına gelir.",
        ],
      ],
    },
  };
