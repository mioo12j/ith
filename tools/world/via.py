import sys
from ride import *
i=int(sys.argv[1]); a,b=NAMES_[i-1],NAMES_[i]; st=['stonebrick','sandbrick','sandbrick','stonebrick','whitebrick','darkbrick','mossybrick','stonebrick','sandbrick'][i-1]; tr=['whitebrick','stonebrick','whitebrick','whitebrick','stonebrick','stonebrick','stonebrick','whitebrick','whitebrick'][i-1]
v=viaduct('via%d'%i,STOP[a]+SPEC[a][0]/2-7,STOP[b]-SPEC[b][0]/2+7,st,tr); pack('via%d'%i,[('still',(0,0,0),v[2],v[3])],{'at':v[1]})
