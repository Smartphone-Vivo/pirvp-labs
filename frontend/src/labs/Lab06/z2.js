$(document).on('mousemove', (event) => {
  $('#coord1').val(event.pageX)
  $('#coord2').val(event.pageY)
})
$('.attr_desc').hide()
$('.TogButton').each(function () {
  $(this).replaceWith($('<button type="button" class="togButton">').text(this.textContent))
})
$('.togButton').attr('aria-expanded', 'false').on('click', function () {
  const expanded = this.getAttribute('aria-expanded') === 'true'
  $(this).attr('aria-expanded', String(!expanded)).text(expanded ? 'Показать' : 'Скрыть')
  $(this).next('.attr_desc').toggle(!expanded)
})
$('#colors tr').on('mouseenter mouseleave', function (event) {
  const color = event.type === 'mouseenter' ? '#fff0a8' : ''
  $(this).children().css('background-color', color)
})
