"use strict";
// Original public demo testimony, not an imitation or quotation of a real official.
const MeridianAddresses=(()=>{
  const cases=[
    "Look at the standpipe. The reservoir has water, but the low canal can carry only one ordinary cistern. Who should get it first, and who will answer to the households still in line?",
    "The heat has outlasted the daylight. A clinic cannot refrigerate medicine with a promise of power tomorrow. Before we grant another reservation, tell us which circuit will actually receive service tonight.",
    "There is grain in storage, yet the school buyer still has an empty kitchen. Before we call this a failed harvest, ask who owns the stock and whether a second signature can put a second lot on the quay.",
    "This is our last sitting, but it is not the district's last year. The pump yard needs metal. If we choose fresh extraction over recovered parts, who inherits the cost after this council goes home?"
  ];
  const seats=[
    "I speak for the compute corridor. I can move a batch to a later interval. Show me a public power receipt before asking the clinic to share its slot.",
    "From the freight desk, my question is simple. Which bay is still empty? Give me a cargo, a destination, and a deadline I can actually meet.",
    "My cabinet must answer at the standpipe. I will support a queue the public can inspect, not a larger promise that nobody can challenge.",
    "A buffer can protect tomorrow's kitchens. If we keep it private today, put the cost of that choice in the minutes, and name the condition for release.",
    "The bank can finance a repair. It cannot turn a credit into a delivery. Show me the additional capacity and say when it comes on line.",
    "I can convene the signatories, not command their stocks. Put the cargo and the deadline in the agreement. Then let the receiving bay test it.",
    "At the food desk we count grain at the kitchen door. If the second lot is still in a warehouse, do not announce a second delivery.",
    "The clinic needs both water and reliable power. A surplus in one bay cannot repair a shortage in the other. Let us inspect both receipts."
  ];
  function address(round,seat){
    if(!Number.isInteger(round)||!cases[round]||!Number.isInteger(seat)||!seats[seat])return null;
    return [{key:`case-${round+1}`,text:cases[round]},{key:`seat-${seat+1}`,text:seats[seat]}];
  }
  let loading;
  function recordings(){
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src="voice-bank.js";
      script.onload=()=>{script.remove();if(globalThis.MeridianVoiceBank)resolve(globalThis.MeridianVoiceBank);
        else{loading=null;reject(Error("The bundled voice bank is invalid."));}};
      script.onerror=()=>{script.remove();loading=null;reject(Error("Could not load the bundled speaker recordings."));};
      document.head.append(script);
    });
    return loading;
  }
  return {cases,seats,address,recordings};
})();
if(typeof module!=="undefined")module.exports=MeridianAddresses;
