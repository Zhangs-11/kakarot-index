const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark' || (!savedTheme && matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.dataset.theme = 'dark';
}
const brief = document.querySelector('#lesson-brief');
const status = document.querySelector('#copy-status');
document.querySelector('#copy-brief').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(brief.value);
    status.textContent = '已复制，可以粘贴到邮件中。';
  } catch {
    brief.focus();
    brief.select();
    status.textContent = '浏览器未允许复制，已选中提纲，请手动复制。';
  }
});
document.querySelector('#email-brief').addEventListener('click', event => {
  event.currentTarget.href = 'mailto:zshuo0828@gmail.com?subject=' + encodeURIComponent('幼儿园教案与课件制作咨询') + '&body=' + encodeURIComponent(brief.value);
});
