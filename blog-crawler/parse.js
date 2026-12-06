import * as cheerio from 'cheerio';

// HTML에서 글 목록 뽑기 — 정적 · 동적 크롤링이 함께 씀
export function parsePosts(html) {
  const $ = cheerio.load(html);
  const posts = [];

  $('[data-template-id="ugcItem"]').each((i, el) => {
    const item = $(el);
    const title = item.find('.sds-comps-text-type-headline1').first();

    posts.push({
      title: title.text().trim(),
      link: title.closest('a').attr('href'),
      summary: item.find('.sds-comps-text-type-body1').first().text().trim(),
      blogger: item.find('[data-heatmap-target="articleSourceJSX_title"] span').first().text().trim(),
      date: item.find('[data-sds-comp="DotDivider"] + span').text().trim(),
    });
  });

  return posts;
}
