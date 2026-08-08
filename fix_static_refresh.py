import io

PATH = r"c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

# setupT38 icinde yeni takim kaydedildikten sonra refreshT38EditTeams cagir
old = """      list.push({ id: id, name: name, eras: eras });
      saveT38Teams(list);
      renderT38List();
      renderGameLibrary();
      $('t38-name').value = ''; $('t38-id').value = '';
      $('t38-eras-container').innerHTML = '';
      addT38EraRow();
      $('t38-status').textContent = 'Takim eklendi.';
      toast('Takim kaydedildi.', 'success');"""

new = """      list.push({ id: id, name: name, eras: eras });
      saveT38Teams(list);
      renderT38List();
      renderGameLibrary();
      if (typeof refreshT38EditTeams === 'function') refreshT38EditTeams();
      $('t38-name').value = ''; $('t38-id').value = '';
      $('t38-eras-container').innerHTML = '';
      addT38EraRow();
      $('t38-status').textContent = 'Takim eklendi.';
      toast('Takim kaydedildi.', 'success');"""

if old in content:
    content = content.replace(old, new)
    print("setupT38 refreshT38EditTeams cagrisi eklendi - OK")
else:
    print("HATA: setupT38 eski metni bulunamadi")

# Ayrica takim silindiginde de refresh
old_del = """        dels[d].addEventListener('click', function () {
          var arr = getT38Teams();
          arr.splice(idx, 1);
          saveT38Teams(arr);
          renderT38List();
          renderGameLibrary();
          toast('Takim silindi.', 'success');
        });"""

new_del = """        dels[d].addEventListener('click', function () {
          var arr = getT38Teams();
          arr.splice(idx, 1);
          saveT38Teams(arr);
          renderT38List();
          renderGameLibrary();
          if (typeof refreshT38EditTeams === 'function') refreshT38EditTeams();
          toast('Takim silindi.', 'success');
        });"""

if old_del in content:
    content = content.replace(old_del, new_del)
    print("setupT38 silme refreshT38EditTeams cagrisi eklendi - OK")
else:
    print("HATA: silme blogu bulunamadi")

with io.open(PATH, "w", encoding="utf-8", newline="\n") as f:
    f.write(content)

print("Kaydedildi.")
