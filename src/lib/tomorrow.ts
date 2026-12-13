// Shiki themes Tomorrow and Tomorrow Night: the same scopes with two palettes.
const rule = (scope: string, foreground?: string, fontStyle?: string, background?: string) => ({
  scope: scope.split(' '),
  settings: { foreground, fontStyle, background }
})

function theme(name: string, c: Record<string, string>, extra: ReturnType<typeof rule>[] = []) {
  return {
    name,
    settings: [
      { settings: { background: c.background, foreground: c.text } },
      rule(
        'emphasis storage comment entity.other.attribute-name entity.other.attribute-name.html ' +
          'entity.other.attribute-name.tag.jade entity.other.attribute-name.tag.pug markup.italic ' +
          'keyword.control variable.language',
        undefined,
        'italic'
      ),
      rule('strong markup.bold markup.heading', undefined, 'bold'),
      rule('markup.underline', undefined, 'underline'),
      rule('comment', c.comment),
      rule('keyword.operator.class constant.other source.php.embedded.line', c.plain, ''),
      rule(
        'variable support.other.variable string.other.link string.regexp entity.name.tag ' +
          'meta.tag declaration.tag',
        c.red
      ),
      rule(
        'constant.numeric constant.language support.constant constant.character ' +
          'variable.parameter punctuation.section.embedded keyword.other.unit',
        c.orange,
        ''
      ),
      rule('entity.name.class entity.name.type.class support.type support.class', c.yellow, ''),
      rule('string constant.other.symbol entity.other.inherited-class markup.heading', c.green, ''),
      rule('keyword.operator constant.other.color', c.aqua),
      rule(
        'entity.name.function meta.function-call support.function ' +
          'keyword.other.special-method meta.block-level',
        c.blue,
        ''
      ),
      rule('keyword storage storage.type entity.other.attribute-name', c.purple),
      rule('meta.separator', c.separator, undefined, c.separatorBackground),
      ...extra
    ]
  }
}

export const light = theme('tomorrow', {
  background: '#FFFFFF',
  text: '#4D4D4C',
  comment: '#8E908C',
  plain: '#666969',
  red: '#C82829',
  orange: '#F5871F',
  yellow: '#C99E00',
  green: '#718C00',
  aqua: '#3E999F',
  blue: '#4271AE',
  purple: '#8959A8',
  separator: '#373B41',
  separatorBackground: '#E0E0E0'
})

export const dark = theme(
  'tomorrow-night',
  {
    background: '#1D1F21',
    text: '#C5C8C6',
    comment: '#969896',
    plain: '#CED1CF',
    red: '#CC6666',
    orange: '#DE935F',
    yellow: '#F0C674',
    green: '#B5BD68',
    aqua: '#8ABEB7',
    blue: '#81A2BE',
    purple: '#B294BB',
    separator: '#CED2CF',
    separatorBackground: '#82A3BF'
  },
  [
    rule('entity.name.tag.css', '#B294BB'),
    rule('invalid', '#CED2CF', '', '#DF5F5F'),
    rule('invalid.deprecated', '#CED2CF', '', '#B798BF')
  ]
)
