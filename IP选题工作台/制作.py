import json,sys,io,base64,re,subprocess as sp,os
from pathlib import Path
from PIL import Image,ImageOps
from docx import Document
from docx.shared import Pt,Cm,RGBColor
from docx.oxml import OxmlElement as E
from docx.oxml.ns import qn
req=json.load(sys.stdin)
dest=Path(req['dir'])
def text(x):
    return re.sub(r'[\x00-\x08\x0b-\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]','',str(x)).strip()
def put(p,s,size=12,col='293D3A',bold=False,before=0,after=5,lh=21):
    r=p.add_run(text(s))
    r.font.name='Arial'
    r._element.rPr.rFonts.set(qn('w:eastAsia'),'微软雅黑')
    r.font.size=Pt(size);r.bold=bold;r.font.color.rgb=RGBColor.from_string(col)
    f=p.paragraph_format;f.line_spacing=Pt(lh);f.space_after=Pt(after);f.space_before=Pt(before)
    f.widow_control=True
    return p
def render():
    data=req['data'];doc=Document();s=doc.sections[0]
    s.page_width=Cm(21);s.page_height=Cm(29.7);s.top_margin=Cm(2.2);s.bottom_margin=Cm(2.1);s.left_margin=s.right_margin=Cm(2.2)
    style=doc.styles['Title']._element.get_or_add_pPr()
    for b in style.findall(qn('w:pBdr')):style.remove(b)
    doc.core_properties.title=text(data['title']);doc.core_properties.author='点石家装'
    put(s.header.paragraphs[0],req['ip']+'     /     '+req['kind'],10,'1B6656',True,0,0,16)
    p=s.footer.paragraphs[0];p.alignment=2
    put(p,req['reference']+'      ·      拍摄脚本      /      ',9,'5A736D',False,0,0,15)
    e=E('w:fldSimple');e.set(qn('w:instr'),'PAGE');p._p.append(e)
    def line(*a):return put(doc.add_paragraph(),*a)
    def heading(name):put(doc.add_paragraph(style='Heading 1'),name,15,'146657',True,10,6,24).paragraph_format.keep_with_next=True
    put(doc.add_paragraph(style='Title'),data['title'],20,'000000',True,0,9,31)
    line('封面    '+data['cover']+'       /       '+data['duration'],11,'8A6129',True)
    scene=req.get('scene') or {}
    if scene:line(scene['group']+'    /    '+scene['name'],11,'146657',True)
    heading(scene.get('heading') or ('配音全文' if '配音' in req['kind'] else '现场口播'))
    for part in data['script']:
        line(part,13,'213735',False,0,6,23)
    doc.add_page_break()
    heading('连续运镜时间表' if '一镜到底' in req['kind'] else '拍摄执行表')
    if scene:
        line('内容重点    '+scene['focus'],10)
        line('拍摄提醒    '+scene['camera'],10)
    line(data['direction'])
    table=doc.add_table(rows=0,cols=3);table.autofit=False
    widths=[3.1,4.3,9.1]
    for c,w in zip(table.columns,widths):c.width=Cm(w)
    for i,vals in enumerate([['时间','场景','动作及画面']]+[[x['time'],x['scene'],x['action']] for x in data['shots']]):
        row=table.add_row();prop=row._tr.get_or_add_trPr();prop.append(E('w:cantSplit'))
        if i==0:prop.append(E('w:tblHeader'))
        for cell,value,w in zip(row.cells,vals,widths):
            cell.width=Cm(w)
            sh=E('w:shd');sh.set(qn('w:fill'),'17584B' if not i else ('EAF3F0' if i%2 else 'F6F8F7'));cell._tc.get_or_add_tcPr().append(sh)
            put(cell.paragraphs[0],value,11,'263B37' if i else 'FFFFFF',not i,6,6,18)
    heading('开拍前确认')
    for note in data['checks']:line(note,11)
    buf=io.BytesIO();doc.save(buf);return buf.getvalue()
def image64(im):
    im.thumbnail((1152,1152));buf=io.BytesIO();im.convert('RGB').save(buf,format='JPEG',quality=82)
    return base64.b64encode(buf.getvalue()).decode()
def media():
    files=req['files'];images=[];bad=[]
    ff=Path.home()/'Documents/Codex/Recovered/新品牌号/黄云章人物封面/tools/ffmpeg-9.1-essentials_build/bin'
    Image.MAX_IMAGE_PIXELS=48000000
    for i,name in enumerate(files[:12]):
        f=dest/name;ext=f.suffix.lower()[1:]
        try:
            if ext in ['mp4','m4v','mov','avi','mkv','webm','wmv']:
                fmt='mov' if ext in ['mp4','m4v','mov'] else 'matroska' if ext in ['mkv','webm'] else 'asf' if ext=='wmv' else 'avi'
                args=['-v','error','-protocol_whitelist','file','-f',fmt]
                def run(tool,params):
                    return sp.check_output([str(ff/(tool+'.exe')),*args,*params],timeout=14,stderr=sp.DEVNULL,creationflags=getattr(sp,'CREATE_NO_WINDOW',0))
                d=float(run('ffprobe',['-show_entries','format=duration','-of','csv=p=0',str(f)]))
                count=min(4,12//len(files))
                for j in range(count):
                    t=round(d*(j+0.5)/count,2)
                    frame=run('ffmpeg',['-threads','2','-ss',str(t),'-i',str(f),'-map','0:v:0','-frames:v','1','-vf','scale=960:960:force_original_aspect_ratio=decrease','-f','image2pipe','-vcodec','mjpeg','-'])
                    images.append([f'视频{i+1} 第{t}秒',image64(Image.open(io.BytesIO(frame)))])
            else:
                with Image.open(f,formats=['JPEG','PNG','GIF','WEBP','BMP','AVIF']) as im:
                    if im.width*im.height>48000000:raise ValueError()
                    images.append([f'图片{i+1}',image64(ImageOps.exif_transpose(im))])
        except Exception:bad.append(i+1)
    return json.dumps(dict(images=images,bad=bad,extra=max(0,len(files)-12)),ensure_ascii=False).encode()
sys.stdout.buffer.write(media() if req['op']=='media' else render())
