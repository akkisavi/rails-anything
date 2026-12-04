---
title: "Analyze"
description: "خطّط لعملية ترحيل: المسارات والقوالب والدوال على دفعات، والاعتماديات والقرارات."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

يكتفي `analyze` بإعداد التقارير. إنه أمر عادي، لذا لا يستهلك التقرير أي tokens. ويسرد:

- اللغات والأطر المكتشفة من المستودع؛
- المسارات والقوالب والدوال، مجمّعة في [دفعات](/ar/docs/concepts/the-loop#%D8%A7%D9%84%D8%AF%D9%81%D8%B9%D8%A7%D8%AA)، مع الوحدات
  `start_here`؛
- كل اعتمادية مع ما يقابلها في Rails، و`rails: null` حيث لا يوجد مقابل؛
- المخاطر لكل وحدة، في موضعها `file:line`؛
- القرارات التي يجب حسمها معك، مع توصية لكل منها.

الاعتمادية التي لا مقابل لها في Rails لا تُكتب يدويًا بصمت أبدًا: ابحث عنها في المصادر
الأصلية ونبّه إليها.
