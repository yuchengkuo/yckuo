import { test } from 'node:test'
import assert from 'node:assert/strict'
import Markdoc from '@markdoc/markdoc'
import config from '../markdoc.config.mjs'

const tokenizer = new Markdoc.Tokenizer({ allowComments: true })
const transform = (source) => Markdoc.transform(Markdoc.parse(tokenizer.tokenize(source)), config)

test('an image keeps its figure when only an annotation or a comment follows it', () => {
  for (const after of ['', ' {% .span-8 %}', ' {% image_isvideo=true %}', ' <!-- note -->'])
    assert.equal(transform(`![a](/work/x)${after}`).children[0].attributes.id, 'work/x')
})

test('text or a second image sharing a paragraph with an image stops the build', () => {
  for (const after of [' A sentence.', '\nA sentence.', '\n![b](/work/y)', ' **bold**'])
    assert.throws(() => transform(`![a](/work/x)${after}`), /image '\/work\/x' must be alone/)
})
