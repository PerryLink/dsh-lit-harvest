# dsh-lit-harvest

**OpenAlex, Crossref, arXiv, और Europe PMC में नियतात्मक बहु-स्रोत साहित्य संग्रह — Unpaywall OA लिंक, पर्याप्तता अंतराल विश्लेषण और REP v1 रन रिकॉर्ड के साथ।**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-lit-harvest real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,862** (2026-11-10 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-lit-harvest); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-lit-harvest` एक ही नियतात्मक कॉल में **OpenAlex**, **Crossref**, **arXiv**, और **Europe PMC** में साहित्य खोजों को फैलाता है, DOI, arXiv ID, और सामान्यीकृत शीर्षक द्वारा परिणामों को डी-डुप्लिकेट करता है, **Unpaywall** के माध्यम से ओपन-एक्सेस PDF लिंक हल करता है, कोटा और शाब्दिक उप-विषय पर्याप्तता (CJK यूनिग्राम और बाइग्राम सहित) का मूल्यांकन करता है, और एक सीमित **REP v1** हार्वेस्ट रन रिकॉर्ड करता है।

प्रत्येक परिणाम में उसका स्रोत, स्रोत ID, `fetchedAt` टाइमस्टैंप और क्वेरी होती है; प्रति-स्रोत त्रुटियों को खाली परिणाम सेट में बदलने के बजाय स्पष्ट रूप से दिखाया जाता है।

## त्वरित प्रारंभ

अपने DeepSeek Harness प्रोफ़ाइल में इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

पोलाइट-पूल एक्सेस और Unpaywall DOI लुकअप के लिए `mailto` संपर्क पता कॉन्फ़िगर करें:

```yaml
mailto: you@example.org
```

कई रजिस्ट्रियों को क्वेरी करने के लिए `lit_search`, ओपन-एक्सेस PDF खोजने के लिए `lit_resolve_oa`, उप-विषय कवरेज अंतराल देखने के लिए `lit_sufficiency`, या सीमित बहु-दौर हार्वेस्ट लूप के लिए `lit_harvest_run` कॉल करें।

## मुख्य क्षमताएं

- **बहु-स्रोत फ़ैन-आउट और डी-डुप्लिकेशन (`lit_search`)**: OpenAlex, Crossref, arXiv, और Europe PMC को क्वेरी करता है, DOI → arXiv ID → सामान्यीकृत शीर्षक द्वारा डी-डुप्लिकेट करता है और मेटाडेटा व OA लिंक को मर्ज करता है।
- **ओपन-एक्सेस लिंक समाधान (`lit_resolve_oa`)**: मौजूदा प्रदाता PDF URL को बनाए रखता है और DOI के लिए Unpaywall को क्वेरी करता है (यदि `mailto` सेट नहीं है तो टाइप की गई `MAILTO_REQUIRED` त्रुटि लौटाता है)।
- **नियतात्मक पर्याप्तता और अंतराल विश्लेषण (`lit_sufficiency`)**: कोर/कुल पेपर कोटा और शाब्दिक उप-विषय कवरेज (CJK यूनिग्राम + बाइग्राम का समर्थन करते हुए) का मूल्यांकन करता है, तथा `gaps[]` और नियतात्मक `nextQueries[]` लौटाता है।
- **सीमित हार्वेस्ट लूप (`lit_harvest_run`)**: कोटा और उप-विषय संतुष्ट होने या `maxRounds` तक पहुंचने तक `search → sufficiency → nextQueries` चलाता है, और एक नियतात्मक रन स्नैपशॉट (`sha256(topic, subtopics, queries, paper identifiers)[:16]`) सहेजता है।

## यह कैसे काम करता है

![dsh-lit-harvest search and sufficiency pipeline](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` स्पष्ट टाइमआउट, प्रति-होस्ट थ्रॉटलिंग और बिना रीडायरेक्ट के केवल पाँच अनुमत API होस्ट को क्वेरी करता है।
2. मर्ज किए गए रिकॉर्ड का मूल्यांकन `lit_sufficiency` द्वारा कॉन्फ़िगर किए गए `minCore`, `minTotal`, और उप-विषय सूचियों के विरुद्ध किया जाता है।
3. `lit_harvest_run` `maxRounds` तक अंतराल-संचालित क्वेरी चलाता है और रन रिकॉर्ड को `ctx.researchEvidence` (या स्टैंडअलोन होने पर `.lit-harvest/runs/<runId>.json`) में सहेजता है।

## कमांड, टूल और UI

| टूल | उद्देश्य |
| --- | --- |
| `lit_search` | OpenAlex, Crossref, arXiv, और Europe PMC में खोजता है, हिट्स को डी-डुप्लिकेट और मर्ज करता है |
| `lit_resolve_oa` | प्रदाता मेटाडेटा और Unpaywall के माध्यम से ओपन-एक्सेस PDF लिंक हल करता है |
| `lit_sufficiency` | कोर/कुल कोटा और शाब्दिक उप-विषय कवरेज की जांच करता है, अंतराल और अगली क्वेरी लौटाता है |
| `lit_harvest_run` | सीमित बहु-दौर हार्वेस्ट लूप चलाता है और नियतात्मक REP रन रिकॉर्ड सहेजता है |

## कॉन्फ़िगरेशन

सभी अनुमत अपस्ट्रीम एंडपॉइंट, पोलाइट-पूल `mailto` नियम, दर सीमाएं और कोटा डिफ़ॉल्ट [docs/configuration.md](docs/configuration.md) में प्रलेखित हैं।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **सख्त होस्ट अनुमति-सूची**: केवल `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk`, और `api.unpaywall.org` से कनेक्ट होता है; HTTP रीडायरेक्ट को अस्वीकार करता है और प्रति होस्ट अनुरोधों को क्रमबद्ध करता है।
- **कोई LLM प्रासंगिकता स्कोरिंग, स्क्रैपिंग या पेवॉल बाईपास नहीं**: पर्याप्तता जांच विशुद्ध रूप से शाब्दिक और पुनः गणनीय हैं; केवल प्रदाता द्वारा उजागर किए गए OA लिंक लौटाए जाते हैं।
- **सौंपी गई जिम्मेदारियाँ**: पूर्ण-टेक्स्ट पार्सिंग के लिए `dsh-doc-anchor`, CNKI निर्यात के लिए `dsh-source-cnki`, और रिट्रैक्शन स्क्रीनिंग के लिए `dsh-retraction-watch` का उपयोग करें।

## संगतता

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- automd:compat -->

## एक्सटेंशन और उन्नत उपयोग

- **`dsh-sr-ledger` और `dsh-cite-verify` के साथ जोड़ें**: PRISMA स्क्रीनिंग के लिए एकत्रित पेपर सूचियों को `dsh-sr-ledger` में फ़ीड करें या `dsh-cite-verify` के माध्यम से DOI सत्यापित करें।

## सामान्य प्रश्न

**`lit_resolve_oa` ने `MAILTO_REQUIRED` क्यों लौटाया?**
Unpaywall को अनुरोध क्वेरी में एक वैध संपर्क ईमेल की आवश्यकता होती है; Unpaywall लुकअप सक्षम करने के लिए अपनी प्लगइन सेटिंग्स में `mailto` कॉन्फ़िगर करें।

**क्या उसी हार्वेस्ट को फिर से चलाने से डुप्लिकेट रन ID बनता है?**
नहीं। रन ID की गणना `sha256(topic, subtopics, queries, paper identifiers)[:16]` से नियतात्मक रूप से की जाती है।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-lit-harvest` `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki`, और `dsh-retraction-watch` के साथ एकीकृत होता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 लाइसेंस](LICENSE) के तहत लाइसेंस प्राप्त। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
