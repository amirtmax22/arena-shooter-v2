const Net={ws:null,room:"",on:null,onclose:null,onopen:null,
connect(name,room){this.room=room;const w=this.ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/?name='+encodeURIComponent(name)+'&room='+encodeURIComponent(room));
w.onopen=()=>Net.onopen&&Net.onopen();w.onmessage=e=>Net.on(JSON.parse(e.data));w.onclose=()=>Net.onclose&&Net.onclose()},
send(o){const w=this.ws;if(w&&w.readyState==1)w.send(JSON.stringify(o))}};
