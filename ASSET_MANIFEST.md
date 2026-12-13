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
