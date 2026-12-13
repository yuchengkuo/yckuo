import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findImages, scanLines } from '../src/lib/media/markdown.ts'

const fence = '```'
const cases = [
  ['finds an image whose alt text has [brackets]', '![a [b] c](work/x)', ['work/x']],
  ['finds an image whose alt text has [[double brackets]]', '![a [[b]] c](work/x)', ['work/x']],
  ['leaves the quoted caption out of the id', "![alt](work/x 'a (paren) title')", ['work/x']],
  ['ignores an escaped \\![', '\\![a](work/x)', []],
  ['ignores examples in code blocks', `${fence}md\n![a](work/x)\n${fence}`, []],
  ['ignores code nested in a longer fence', '````liquid\n```css\n![a](work/x)\n```\n````', []],
  ['resumes after a nested fence closes', '````text\n```\n````\n\n![a](work/x)', ['work/x']],
  ['does not let ``` close a ~~~ fence', '~~~\n```\n![a](work/x)\n~~~\n![b](work/y)', ['work/y']],
  ['treats a 4-space indented ``` as text', '    ```\n\n![a](work/x)', ['work/x']],
  ['treats a 3-space indented ``` as a fence', '   ```\n![a](work/x)\n   ```', []],
  ['treats ```js``` on one line as inline code', '```js``` is inline\n\n![a](work/x)', ['work/x']],
  ['ignores a commented-out image', '<!--\n![a](work/x)\n-->\n![b](work/y)', ['work/y']],
  ['treats <!-- in inline code as text', '`<!--`\n\n![a](work/x)\n\n-->', ['work/x']],
  ['treats <!-- in a code block as text', `${fence}\n<!--\n${fence}\n![a](work/x)\n-->`, ['work/x']]
]

for (const [behaviour, text, ids] of cases)
  test(behaviour, () =>
    assert.deepEqual(
      findImages(text).map((i) => i.src),
      ids
    )
  )

test('keeps line numbers after a comment that spans lines', () => {
  assert.equal(findImages('<!--\n\n-->\n![a](work/x)')[0].line, 4)
})

test('reports an unclosed fence, which would hide every image after it', () => {
  assert.equal(scanLines('```ts\n![a](work/x)'), false)
  assert.equal(scanLines('```ts\n```'), true)
})
