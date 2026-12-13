/*
 * Transforms must be synchronous, or getHeadings() returns [] for every document.
 * Call component() only in `render:`; transforms read it back from config.nodes.
 */
import Markdoc from '@markdoc/markdoc'
import { defineMarkdocConfig, component } from '@astrojs/markdoc/config'
import { highlight } from './src/lib/highlighter.ts'

export default defineMarkdocConfig({
  nodes: {
    // prose.css draws the '#'; a text child would end up in the heading's text.
    heading: {
      children: ['inline'],
      attributes: {
        id: { type: String },
        level: { type: Number, required: true, default: 1 },
        link: { type: Boolean, default: true }
      },
      transform(node, config) {
        const attributes = node.transformAttributes(config)
        const children = node.transformChildren(config)
        const level = node.attributes.level
        const id = generateID(children, attributes)

        return new Markdoc.Tag(
          `h${level}`,
          { ...attributes, id },
          [
            ...children,
            attributes.link &&
              new Markdoc.Tag(
                'a',
                { href: `#${id}`, 'aria-hidden': '', tabIndex: '-1', 'data-anchor': '' },
                []
              )
          ].filter(Boolean)
        )
      }
    },

    // Keep the default schema spread, or captions are silently dropped.
    image: {
      ...Markdoc.nodes.image,
      render: component('./src/components/Img.astro')
    },

    fence: {
      render: component('./src/components/CodeBlock.astro'),
      children: ['inline', 'text'],
      attributes: {
        content: { type: String, render: false },
        language: { type: String },
        process: { type: Boolean, render: false },
        highlight: { type: Array }
      },
      transform(node, config) {
        const attributes = node.transformAttributes(config)
        const children = node.transformChildren(config)
        const lang = attributes.language || 'text'
        const code = (typeof children[0] === 'string' && children[0]) || node.attributes.content
        return new Markdoc.Tag(
          config.nodes.fence.render,
          { ...attributes, code: highlight(code, lang) },
          []
        )
      }
    },

    // An image-only paragraph becomes a figure. A leading `/` marks a Cloudinary id.
    paragraph: {
      attributes: {
        image_title: { type: String },
        image_description: { type: String },
        image_isvideo: { type: Boolean }
      },
      transform(node, config) {
        const [img, ...rest] = node.children[0]?.children ?? []
        if (img?.type === 'image') {
          // The figure replaces the whole paragraph, so anything else in it would vanish.
          const isBlank = (n) =>
            n.type === 'comment' || (n.type === 'text' && !n.attributes.content.trim())
          if (!rest.every(isBlank))
            throw new Error(
              `the image '${img.attributes.src}' must be alone in its paragraph, or the rest is lost`
            )

          img.attributes = { ...img.attributes, ...node.attributes }

          let description = ''

          const src = img.attributes.src ?? ''
          if (src.startsWith('/')) {
            img.attributes.id = src.slice(1)
            delete img.attributes.src
          } else if (!src.startsWith('http')) {
            img.attributes.id = src
            delete img.attributes.src
          }

          if (img.attributes.image_description) description = img.attributes.image_description

          // Forward image_isvideo by hand: transformAttributes() drops it and videos become broken <img>.
          return new Markdoc.Tag(
            config.nodes.image.render,
            {
              ...img.transformAttributes(config),
              description,
              image_isvideo: Boolean(img.attributes.image_isvideo)
            },
            img.transformChildren(config)
          )
        }

        return new Markdoc.Tag(
          'p',
          node.transformAttributes(config),
          node.transformChildren(config)
        )
      }
    }
  },

  tags: {
    deflist: {
      render: 'dl',
      children: ['paragraph', 'list'],
      transform(node, config) {
        const children = []
        for (const child of node.children) {
          if (child.type === 'paragraph')
            children.push(new Markdoc.Tag('dt', {}, child.transformChildren(config)))
          // Definitions: list > item > inline
          if (child.type === 'list')
            for (const dd of child.children.map((item) => item.transformChildren(config)))
              children.push(new Markdoc.Tag('dd', {}, [...dd]))
        }
        return new Markdoc.Tag('dl', node.transformAttributes(config), children)
      }
    },

    grid: {
      render: component('./src/components/Grid.astro'),
      children: ['paragraph']
    },

    expand: {
      render: component('./src/components/Expand.astro'),
      attributes: { title: { type: String } }
    },

    span: { render: 'span' }
  }
})

function generateID(children, attributes) {
  if (attributes.id && typeof attributes.id === 'string') return attributes.id
  return children
    .filter((child) => typeof child === 'string')
    .join(' ')
    .replace(/[?]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
}
