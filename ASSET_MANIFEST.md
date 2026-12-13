# Ассеты первого этапа

| Группа | Состав | Происхождение |
| --- | --- | --- |
| GLB | Амбар, дом, колодец, корова | Авторские модели в этом проекте |
| Окружение | Земля, тропы, пруд, прибрежные камни, ограды, сено, утварь | Процедурная геометрия и материалы проекта |
| Растительность | Яблони, лес, кусты, цветы, трава, посадки | Процедурная геометрия проекта |
| Управление | Значки камеры, музыки, звуков, ресурсов, рынка, грядок, звезды, кубка, настроек и заблокированной стройки | Собственная векторная графика |
| Портрет | `public/ui/farmer.jpg`, 256 × 256 | Оригинальный персонаж, созданный встроенным ImageGen для интерфейса игры |
| Интерфейс | Nunito Variable, кириллица и латиница | The Nunito Project Authors, [SIL Open Font License 1.1](public/Nunito-OFL.txt) |
| Сбор урожая | Шорох колосьев | Фильтрованный шум Web Audio, без сторонних записей |

Скриншоты использованы для анализа композиции, в сборку не входят. Для собственных визуальных ассетов отдельная публичная лицензия не назначена. Three.js и React распространяются по MIT.

## Портрет фермера

Запрос к встроенному ImageGen для единственного портрета

> One individual square player avatar illustration for our cozy isometric mobile farming game, meant to read at 60 by 60 pixels. A friendly original adult female farmer with expressive warm dark brown eyes, a few freckles, dark chestnut wavy hair in one loose braid, a golden straw sunhat with a scarlet band and one little white daisy tucked into the band, a sunny yellow top with denim overall straps. Very tight centered head and shoulders portrait, facing us with head tilted a little towards the right, big natural smile, joyful and capable. The face is large and fully visible and fills most of the square. Charming dimensional hand-painted 3D casual game icon style, sculpted rounded forms, soft warm daylight and golden rim light, saturated warm color accents and clear silhouette. Uncluttered sunny turquoise sky with soft green orchard blur at bottom in background. Full bleed square with no border, no UI, no lettering, no icons, no hands. Not photorealistic.

## Музыка

Файл `public/audio/tea-for-two.mp3` содержит инструментальную адаптацию рефрена «Tea for Two» Винсента Юманса. Использованы страницы 4–6 [издания Harms Inc. 1924 года, 7076-4](https://levysheetmusic.mse.jhu.edu/collection/214/012) из коллекции Levy, Johns Hopkins University. Адаптация для фортепиано, щипкового контрабаса и щёток, 82 удара в минуту, 32 такта. Вокал и текст отсутствуют.

- Рояль [Salamander Grand Piano V3](https://github.com/sfzinstruments/SalamanderGrandPiano) записал Alexander Holm. Лицензия [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Отдельные ноты обрезаны, транспонированы, отфильтрованы и сведены с другими инструментами.
- Контрабас [VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE). Запись Sam Gossner и Simon Dalzell, нарезка Elan Hickler. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Использованы отдельные звуки пиццикато с изменённой высотой и длительностью.
- Щётки смоделированы фильтрацией шума. Сведение выполнено для игры. Сведения об источниках также включены в метаданные MP3.

## Иллюстрации для меню

Встроенный ImageGen создал 16 оригинальных иллюстраций для стройки, магазина и навигации. [Лист спрайтов](public/ui/market.webp) хранится в WebP с прозрачностью, сетка 4 × 4. Порядок ячеек задан в `src/ui/Catalog.tsx`.

Запрос к ImageGen

```text
Create a professional transparent game sprite sheet of EXACTLY 16 beautiful, colorful, original inventory icons in a rigid FOUR COLUMNS BY FOUR ROWS layout, square canvas, no text, no frames. Each illustration is isolated, fully inside its own equal-size square cell, CENTERED exactly on the grid (centers at 12.5%, 37.5%, 62.5%, 87.5% across and down), same scale, 10% clear padding inside each cell on all sides. No visible grid or scenery. Premium cozy farming game icon painting with chunky rounded silhouettes, clean dark warm brown contour shading, rich dimensional colors, gentle golden top-left daylight, bright sunlit edges, hand-painted 3D casual mobile game assets. Clear and readable at 56px. Rows IN THIS EXACT ORDER, left to right:
Row 1: a whimsical cream stone windmill with red roof and four golden sails on a tiny grass base; a small tilted square tilled farm plot with golden wheat and carrots; a cute brown spotted cow head alongside a small white hen; a small wooden garden bench with a bush of pink flowers behind it.
Row 2: cute smiling golden puppy and ginger kitten heads together; an open wooden storage crate holding little red-roofed model house and a fence; a quaint village bakery with a loaf shaped sign and brick chimney; a small wooden red roof chicken coop with a ramp.
Row 3: a lush little green apple tree with scarlet apples; a brown cloth sack stuffed with bright gold coins and a few coins spilled; a blue drawstring pouch overflowing with faceted bright CYAN BLUE diamonds; a woven basket heaped with gold coins AND cyan blue gems, luxurious.
Row 4: a wrapped scarlet red gift box with big golden satin bow and a few golden coins; two friendly smiling adult farmers' head-and-shoulders portraits together (bearded man in green cap and brunette woman in straw hat); a freestanding wooden order notice board with a pinned parchment, a tiny wheat sprig and red pushpin; a rolled blue house blueprint with a diagonal carpenter's hammer.
No background, no text, no typography, no numbers, no lettering or watermarks, no extra objects, no characters from existing IP. Icons should not touch one another.
```
