const styles = ['text1', 'text2', 'text3']
const originalImage = new URL('./Pics/pic1.jpg', import.meta.url).href
const hoverImage = new URL('./Pics/pic2.jpg', import.meta.url).href
$('button').on('click', function () {
  const index = $('button').index(this)
  $(document.body).removeClass(styles)
  if (index < styles.length) $(document.body).addClass(styles[index])
})
$('#backcolor').on('change', function () {
  $(document.body).css('background-color', this.value)
})
$('#list_1').on('mouseenter mouseleave', function (event) {
  $(this).find('li').css('text-decoration', event.type === 'mouseenter' ? 'underline' : '')
})
$('#list_2').on('mouseenter mouseleave', function (event) {
  $(this).find('li').css('font-style', event.type === 'mouseenter' ? 'italic' : '')
})
$('#Roll').on('mouseenter mouseleave', function (event) {
  this.src = event.type === 'mouseenter' ? hoverImage : originalImage
})
