import sys,glob,os
d=sys.argv[1]; css=open(os.path.join(d,'_shared.css')).read()
for f in glob.glob(os.path.join(d,'*.src.html')):
    out=f.replace('.src.html','.html'); open(out,'w').write(open(f).read().replace('/*SHARED*/',css)); print(out)
