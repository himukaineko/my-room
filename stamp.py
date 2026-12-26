# 公開の前に動かす。index.html が読むファイルに、中身から作った目印(?v=…)を付ける。
# 中身が変わると目印も変わるので、更新直後に古いファイルと新しいファイルが混ざらない。
import hashlib, pathlib, re

here = pathlib.Path(__file__).parent
page = here / 'index.html'


def mark(m):
    data = (here / m[1]).read_bytes().replace(b'\r\n', b'\n')
    return f'<script src="{m[1]}?v={hashlib.sha256(data).hexdigest()[:8]}"></script>'


old = page.read_bytes().decode('utf-8')
new, n = re.subn(r'<script src="([\w-]+\.js)(?:\?v=\w+)?"></script>', mark, old)
if new != old:
    page.write_bytes(new.encode('utf-8'))
print(f'{n} files,', 'updated' if new != old else 'no change')
