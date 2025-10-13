export default {
  plugins: {
    'autoprefixer': {},
    'cssnano': {
      preset: ['advanced', {
        discardComments: { removeAll: true }
      }]
    }
  }
}