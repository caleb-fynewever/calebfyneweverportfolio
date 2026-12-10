import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PixelGame from './PixelGame';
import {pixelPack} from './pixelPuzzles';

test.each(['stamp-works','word-spool','parcel-scale'])('a complete daily %s run submits a timed result',id=>{
  const finish=jest.fn();
  const pack=pixelPack(20800);
  render(<PixelGame id={id} day={20800} onDraft={()=>{}} onFinish={finish}/>);
  const click=name=>fireEvent.click(screen.getByRole('button',{name}));
  if(id==='stamp-works'){
    pack.stamp.grid.forEach((row,r)=>row.forEach((p,c)=>{if(p==='1') click('Row '+(r+1)+', column '+(c+1));}));
    click('Print stamp');
  } else if(id==='word-spool'){
    for(const {word} of pack.spool){
      for(const pair of word.match(/../g)) fireEvent.click(screen.getAllByRole('button',{name:pair}).find(b=>b.getAttribute('aria-pressed')==='false'));
      click('Check word');
    }
  } else {
    for(const {weights,target,count} of pack.orders){
      for(let mask=0;mask<1<<weights.length;mask++){
        const chosen=weights.filter((_,i)=>mask & (1<<i));
        if(chosen.length===count && chosen.reduce((a,b)=>a+b,0)===target){chosen.forEach(w=>click(w+' kg'));break;}
      }
      click('Weigh parcels');
    }
  }
  expect(finish).toHaveBeenCalledTimes(1);
  expect(finish.mock.calls[0][0].primaryScore).toBeGreaterThanOrEqual(1);
});

test('Lantern Call plays each signal before accepting the return sequence', () => {
  jest.useFakeTimers();
  try {
    const finish = jest.fn();
    render(<PixelGame id="lantern-call" day={20800} onDraft={() => {}} onFinish={finish} />);
    for (const signal of pixelPack(20800).signals) {
      fireEvent.click(screen.getByRole('button', {name: 'Watch signal'}));
      expect(screen.getByRole('button', {name: 'Lantern 1'})).toBeDisabled();
      act(() => jest.runAllTimers());
      for (const pad of signal) {
        fireEvent.click(screen.getByRole('button', {name: 'Lantern ' + (pad + 1)}));
      }
    }
    expect(finish).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});

test('each game gets a distinct playable challenge across ten years of editions', () => {
  const first = Date.UTC(2026, 11, 11) / 86400000;
  const seen = Array.from({length:4}, () => new Set());
  for (let day = first; day < first + 3653; day++) {
    const {stamp, spool, signals, orders} = pixelPack(day);
    const signatures = [stamp.rows, spool.map(p => p.word), signals,
      orders.map(p => [...p.weights].sort((a,b) => a-b))];
    signatures.forEach((signature,i) => seen[i].add(JSON.stringify(signature)));
  }
  expect(seen.map(set => set.size)).toEqual([3653,3653,3653,3653]);
  expect(pixelPack(first)).toEqual(pixelPack(first));
});
