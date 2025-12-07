const { useState, useMemo, useEffect, useRef } = React;
const { 
  Settings, Calculator, FileText, Activity, Microscope, CheckCircle, 
  RotateCcw, Cpu, Disc, Hammer, Beaker, ChevronDown, ChevronRight,
  FlaskConical, Monitor, Printer, Info, Scan, Flame, Layers, Wrench, FileCheck, Zap, Sliders, Box, Users, Clock, Plus, X, Trash2, Truck, Calendar, FileBadge, BarChart2, PieChart, Lightbulb, PlayCircle, Grid, Copy, Save, Upload, Download, MoreHorizontal, ArrowRightLeft
} = LucideReact;

// --- UI Components ---
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-sm border border-slate-200 p-4 ${className}`}>
    {children}
  </div>
);

const SectionHeader = ({ icon: Icon, title, onClick, isOpen, lastUpdated }) => (
  <div 
    className={`flex items-center justify-between text-slate-700 border-b pb-2 mb-4 ${onClick ? 'cursor-pointer hover:bg-slate-50' : ''}`}
    onClick={onClick}
  >
    <div className="flex items-center gap-2">
      <Icon className="w-5 h-5 text-slate-500" />
      <h3 className="font-bold text-lg">{title}</h3>
    </div>
    <div className="flex items-center gap-3">
        {lastUpdated && (
            <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1 font-medium border">
                <Calendar className="w-3 h-3" /> Updated: {lastUpdated.split('T')[0]}
            </span>
        )}
        {onClick && (isOpen ? <ChevronDown className="w-4 h-4"/> : <ChevronRight className="w-4 h-4"/>)}
    </div>
  </div>
);

const InputGroup = ({ label, value, onChange, unit, step = 1, min = 0, readOnly = false, subLabel = "", type="number" }) => (
  <div className="mb-2">
    <label className="block text-xs font-medium text-slate-600 mb-1 truncate">
      {label} <span className="text-[10px] text-slate-400 font-normal">{subLabel}</span>
    </label>
    <div className="flex items-center gap-2">
      {type === "text" ? (
         <input
          type="text"
          value={value}
          onChange={(e) => !readOnly && onChange(e.target.value)}
          className={`w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-500 outline-none text-right font-mono text-sm ${readOnly ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''}`}
          readOnly={readOnly}
        />
      ) : (
        <input
          type="number"
          value={value}
          onChange={(e) => !readOnly && onChange(parseFloat(e.target.value) || 0)}
          className={`w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-500 outline-none text-right font-mono text-sm ${readOnly ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''}`}
          step={step}
          min={min}
          readOnly={readOnly}
        />
      )}
      <span className="text-xs text-slate-500 w-8">{unit}</span>
    </div>
  </div>
);

const CheckboxGroup = ({ label, checked, onChange }) => (
  <div className="mb-2 flex items-center justify-between p-2 border rounded hover:bg-slate-50 cursor-pointer" onClick={() => onChange(!checked)}>
    <label className="text-sm font-medium text-slate-700 cursor-pointer select-none">{label}</label>
    <div className={`w-5 h-5 border rounded flex items-center justify-center transition-colors ${checked ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}`}>
      {checked && <CheckCircle className="w-3.5 h-3.5 text-white" />}
    </div>
  </div>
);

const SelectGroup = ({ label, value, options, onChange }) => (
  <div className="mb-2">
    <label className="block text-xs font-medium text-slate-600 mb-1 truncate">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
    >
      <option value="none">None</option>
      {options.map(opt => (
        <option key={opt.id} value={opt.id}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// --- Charts ---
const SimpleDonutChart = ({ data }) => {
  const total = data.reduce((acc, cur) => acc + cur.value, 0);
  if (total === 0) return <div className="text-xs text-slate-400 text-center py-4">No Cost Data</div>;

  let currentAngle = 0;
  const gradientParts = data.map(item => {
    const start = currentAngle;
    const percentage = (item.value / total) * 100;
    const end = currentAngle + percentage;
    currentAngle = end;
    return `${item.color} ${start}% ${end}%`;
  });

  return (
    <div className="flex items-center gap-4">
      <div 
        className="w-24 h-24 rounded-full shadow-inner relative shrink-0"
        style={{ background: `conic-gradient(${gradientParts.join(', ')})` }}
      >
        <div className="absolute inset-0 m-auto w-12 h-12 bg-white rounded-full flex items-center justify-center text-[10px] font-bold text-slate-600 leading-tight text-center">
          Total<br/>${total.toFixed(0)}
        </div>
      </div>
      <div className="flex flex-col gap-1 text-xs">
        {data.map(item => (
          <div key={item.label} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
            <span className="text-slate-600 w-16">{item.label}</span>
            <span className="font-mono font-bold">${item.value.toFixed(2)}</span>
            <span className="text-slate-400">({((item.value/total)*100).toFixed(1)}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SensitivityLineChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  const width = 100; 
  const height = 50;
  const padding = 5;
   
  const maxX = Math.max(...data.map(d => d.x));
  const minX = Math.min(...data.map(d => d.x));
  const maxY = Math.max(...data.map(d => d.y));
  const minY = Math.min(...data.map(d => d.y)) * 0.8; 

  const getCoord = (x, y) => {
    const cx = padding + ((x - minX) / (maxX - minX)) * (width - 2 * padding);
    const cy = height - padding - ((y - minY) / (maxY - minY)) * (height - 2 * padding);
    return `${cx},${cy}`;
  };

  const pathD = `M ${data.map(d => getCoord(d.x, d.y)).join(' L ')}`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#e2e8f0" strokeWidth="0.5" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e2e8f0" strokeWidth="0.5" />
        <path d={pathD} fill="none" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((d, i) => (
          <circle 
            key={i} 
            cx={getCoord(d.x, d.y).split(',')[0]} 
            cy={getCoord(d.x, d.y).split(',')[1]} 
            r="1" 
            fill="white" 
            stroke="#2563eb" 
            strokeWidth="0.5"
          />
        ))}
        <text x={padding} y={height} fontSize="3" fill="#64748b">1 Part</text>
        <text x={width - padding} y={height} fontSize="3" fill="#64748b" textAnchor="end">{maxX} Parts</text>
      </svg>
      <div className="flex justify-between text-xs text-slate-500 mt-1">
        <span>Unit Cost: 1 Part (${data[0].y.toFixed(0)})</span>
        <span>{maxX} Parts (${data[data.length-1].y.toFixed(0)})</span>
      </div>
    </div>
  );
};

// --- Helper Functions ---
const calculateRate = (price, resale, maint, life, hours, utility = 0) => {
  if (life <= 0 || hours <= 0) return 0;
  const totalCost = (price - resale) + (maint * life);
  const totalHours = life * hours;
  return (totalCost / totalHours) + utility;
};

// --- Labor Composer ---
const LaborComposer = ({ value, onChange, options, rates }) => {
  const [selectedRole, setSelectedRole] = useState('senior');
   
  const safeValue = value || {};
   
  const addRole = () => {
    const currentQty = safeValue[selectedRole] || 0;
    onChange({ ...safeValue, [selectedRole]: currentQty + 1 });
  };

  const updateQty = (role, newQty) => {
    if (newQty <= 0) {
      const newValue = { ...safeValue };
      delete newValue[role];
      onChange(newValue);
    } else {
      onChange({ ...safeValue, [role]: newQty });
    }
  };

  const removeRole = (role) => {
    const newValue = { ...safeValue };
    delete newValue[role];
    onChange(newValue);
  };

  const totalHourlyCost = Object.entries(safeValue).reduce((acc, [role, qty]) => {
    return acc + (rates[role] || 0) * qty;
  }, 0);

  return (
    <div className="mb-2">
      <label className="block text-xs font-medium text-slate-600 mb-1">Workforce Allocation</label>
      <div className="bg-slate-50 rounded border p-2">
        <div className="space-y-1 mb-2">
          {Object.entries(safeValue).length === 0 && <div className="text-xs text-slate-400 italic">No workforce assigned</div>}
          {Object.entries(safeValue).map(([role, qty]) => (
            <div key={role} className="flex items-center gap-2 text-sm">
              <span className="flex-1 font-medium text-slate-700">
                {options.find(o => o.id === role)?.label || role}
              </span>
              <div className="flex items-center bg-white border rounded">
                <input 
                  type="number" 
                  value={qty} 
                  onChange={(e) => updateQty(role, parseFloat(e.target.value))}
                  className="w-12 px-1 py-0.5 text-right outline-none text-xs"
                  step={0.1}
                />
                <span className="text-[10px] text-slate-400 px-1">FTE</span>
              </div>
              <button onClick={() => removeRole(role)} className="text-red-400 hover:text-red-600">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
         
        <div className="flex gap-1 border-t pt-2 mt-1">
          <select 
            value={selectedRole} 
            onChange={(e) => setSelectedRole(e.target.value)}
            className="flex-1 text-xs border rounded px-1 py-1 bg-white outline-none"
          >
            {options.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.label} (${rates[opt.id]}/h)</option>
            ))}
          </select>
          <button 
            onClick={addRole}
            className="bg-blue-100 text-blue-700 hover:bg-blue-200 rounded px-2 py-1 flex items-center"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
         
        <div className="text-right mt-2 text-xs font-bold text-slate-600">
          Team Rate: ${totalHourlyCost.toFixed(2)}/hr
        </div>
      </div>
    </div>
  );
};

const ResourceCalculator = ({ label, prefix, params, updateParam, hasUtility = false, isSoftware = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const price = params[`${prefix}_price`];
  const resale = params[`${prefix}_resale`];
  const maint = params[`${prefix}_maint`];
  const life = params[`${prefix}_life`];
  const hours = params[`${prefix}_hours`];
  const utility = hasUtility ? params[`${prefix}_utility_hourly`] : 0;
  const hourlyRate = calculateRate(price, resale, maint, life, hours, utility);

  return (
    <div className="border rounded-md mb-3 bg-slate-50 overflow-hidden">
      <div className="flex justify-between items-center p-3 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => setIsOpen(!isOpen)}>
        <div className="flex items-center gap-2">
          {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400"/> : <ChevronRight className="w-4 h-4 text-slate-400"/>}
          <span className="font-semibold text-sm text-slate-700">{label}</span>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-500 block">Hourly Rate</span>
          <span className="text-blue-600 font-bold font-mono">${hourlyRate.toFixed(2)}/hr</span>
        </div>
      </div>
      {isOpen && (
        <div className="p-3 bg-white border-t grid grid-cols-2 md:grid-cols-3 gap-3">
          <InputGroup label={isSoftware ? "License Cost" : "Purchase Price"} value={price} onChange={(v) => updateParam(`${prefix}_price`, v)} unit="$" />
          <InputGroup label="Resale Value" value={resale} onChange={(v) => updateParam(`${prefix}_resale`, v)} unit="$" subLabel={isSoftware ? "(Usually 0)" : ""} />
          <InputGroup label="Annual Maint." value={maint} onChange={(v) => updateParam(`${prefix}_maint`, v)} unit="$" />
          <InputGroup label="Useful Life" value={life} onChange={(v) => updateParam(`${prefix}_life`, v)} unit="yr" subLabel={isSoftware ? "(1 if Sub)" : ""} />
          <InputGroup label="Annual Ops" value={hours} onChange={(v) => updateParam(`${prefix}_hours`, v)} unit="hr" />
          {hasUtility && <InputGroup label="Utility Rate" value={utility} onChange={(v) => updateParam(`${prefix}_utility_hourly`, v)} unit="$/hr" subLabel="(Elec/Gas)" />}
        </div>
      )}
    </div>
  );
};

const ProcessActivityRow = ({ title, prefix, params, updateParam, options, laborRates, calculatedCost }) => {
  const isOutsourced = params[`${prefix}_is_outsourced`];

  return (
    <div className={`p-3 bg-white border rounded-lg shadow-sm mb-3 transition-colors ${isOutsourced ? 'border-orange-200 bg-orange-50' : 'border-slate-200'}`}>
      <div className="flex justify-between items-center mb-3 border-b pb-2">
        <h4 className="font-bold text-slate-700 flex items-center gap-2">
          {isOutsourced ? <Truck className="w-4 h-4 text-orange-500" /> : <Clock className="w-4 h-4 text-blue-500" />}
          {title}
        </h4>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-slate-100 rounded-full p-0.5 cursor-pointer" onClick={() => updateParam(`${prefix}_is_outsourced`, !isOutsourced)}>
            <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${!isOutsourced ? 'bg-white text-slate-700 shadow' : 'text-slate-400'}`}>Internal</div>
            <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${isOutsourced ? 'bg-orange-500 text-white shadow' : 'text-slate-400'}`}>Outsource</div>
          </div>
          <div className="text-right ml-2">
            <div className="text-[10px] text-slate-500 uppercase tracking-wide">Activity Cost</div>
            <div className={`font-bold ${isOutsourced ? 'text-orange-700' : 'text-slate-800'}`}>${calculatedCost.toFixed(2)}</div>
          </div>
        </div>
      </div>
       
      {!isOutsourced ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 animate-in fade-in duration-300">
          <InputGroup label="Process Time" value={params[`${prefix}_time`]} onChange={(v) => updateParam(`${prefix}_time`, v)} unit="hr" />
          <LaborComposer 
            value={params[`${prefix}_labor`]} 
            onChange={(newVal) => updateParam(`${prefix}_labor`, newVal)}
            options={options.labor}
            rates={laborRates}
          />
          <SelectGroup label="Hardware Resource" value={params[`${prefix}_hw`]} options={options.hw} onChange={(v) => updateParam(`${prefix}_hw`, v)} />
          <SelectGroup label="Software Resource" value={params[`${prefix}_sw`]} options={options.sw} onChange={(v) => updateParam(`${prefix}_sw`, v)} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
          <InputGroup label="Outsource Quote (Total)" value={params[`${prefix}_ext_cost`]} onChange={(v) => updateParam(`${prefix}_ext_cost`, v)} unit="$" />
          <InputGroup label="Lead Time" value={params[`${prefix}_lead_time`]} onChange={(v) => updateParam(`${prefix}_lead_time`, v)} unit="days" />
        </div>
      )}
    </div>
  );
};

// --- GLOBAL CALCULATOR LOGIC ---
const calculateTotalCostLogic = (currentParams, overridePartCount = null) => {
    const p = currentParams;
    const count = overridePartCount !== null ? overridePartCount : (p.part_count || 1);

    const buildArea = p.hw_lpbf_spec_build_x * p.hw_lpbf_spec_build_y;
    const partArea = (p.part_dim_post_x || 50) * (p.part_dim_post_y || 50); 
    const safePartArea = partArea > 0 ? partArea : 2500;
    
    let auto_max_parts = Math.floor((buildArea * 0.6) / safePartArea);
    if (auto_max_parts < 1) auto_max_parts = 1;

    let num_build_batches = 1;
    if (p.part_use_auto_batch) {
      num_build_batches = Math.ceil(count / auto_max_parts);
    } else {
      num_build_batches = p.part_manual_batch_count;
    }
    if (num_build_batches < 1) num_build_batches = 1;

    const labor_rates = {
      none: 0, beginner: p.labor_rate_beginner, junior: p.labor_rate_junior, senior: p.labor_rate_senior, expert: p.labor_rate_expert,
      operator: p.labor_rate_beginner, engineer: p.labor_rate_senior, technician: p.labor_rate_junior, quality: p.labor_rate_senior,
    };

    const hw_rates = {
      none: 0,
      hw_lpbf: calculateRate(p.hw_lpbf_price, p.hw_lpbf_resale, p.hw_lpbf_maint, p.hw_lpbf_life, p.hw_lpbf_hours, p.hw_lpbf_utility_hourly),
      hw_peri: calculateRate(p.hw_sieve_price, p.hw_sieve_resale, p.hw_sieve_maint, p.hw_sieve_life, p.hw_sieve_hours) +
               calculateRate(p.hw_depowder_price, p.hw_depowder_resale, p.hw_depowder_maint, p.hw_depowder_life, p.hw_depowder_hours) +
               calculateRate(p.hw_dust_col_price, p.hw_dust_col_resale, p.hw_dust_col_maint, p.hw_dust_col_life, p.hw_dust_col_hours) +
               calculateRate(p.hw_vacuum_price, p.hw_vacuum_resale, p.hw_vacuum_maint, p.hw_vacuum_life, p.hw_vacuum_hours),
      hw_ws_cad: calculateRate(p.hw_ws_cad_price, p.hw_ws_cad_resale, p.hw_ws_cad_maint, p.hw_ws_cad_life, p.hw_ws_cad_hours),
      hw_ws_sim: calculateRate(p.hw_ws_sim_price, p.hw_ws_sim_resale, p.hw_ws_sim_maint, p.hw_ws_sim_life, p.hw_ws_sim_hours),
      hw_ws_slice: calculateRate(p.hw_ws_slice_price, p.hw_ws_slice_resale, p.hw_ws_slice_maint, p.hw_ws_slice_life, p.hw_ws_slice_hours),
      hw_furnace: calculateRate(p.hw_furnace_price, p.hw_furnace_resale, p.hw_furnace_maint, p.hw_furnace_life, p.hw_furnace_hours),
      hw_edm: calculateRate(p.hw_edm_price, p.hw_edm_resale, p.hw_edm_maint, p.hw_edm_life, p.hw_edm_hours),
      hw_surf: calculateRate(p.hw_surf_price, p.hw_surf_resale, p.hw_surf_maint, p.hw_surf_life, p.hw_surf_hours),
      hw_cut: calculateRate(p.hw_cut_price, p.hw_cut_resale, p.hw_cut_maint, p.hw_cut_life, p.hw_cut_hours),
      hw_om: calculateRate(p.hw_om_price, p.hw_om_resale, p.hw_om_maint, p.hw_om_life, p.hw_om_hours),
      hw_sem: calculateRate(p.hw_sem_price, p.hw_sem_resale, p.hw_sem_maint, p.hw_sem_life, p.hw_sem_hours),
      hw_cmm: calculateRate(p.hw_cmm_price, p.hw_cmm_resale, p.hw_cmm_maint, p.hw_cmm_life, p.hw_cmm_hours),
      hw_utm: calculateRate(p.hw_utm_price, p.hw_utm_resale, p.hw_utm_maint, p.hw_utm_life, p.hw_utm_hours),
    };

    const sw_rates = {
      none: 0,
      sw_cad: calculateRate(p.sw_cad_price, p.sw_cad_resale, p.sw_cad_maint, p.sw_cad_life, p.sw_cad_hours),
      sw_sim: calculateRate(p.sw_sim_price, p.sw_sim_resale, p.sw_sim_maint, p.sw_sim_life, p.sw_sim_hours),
      sw_prep: calculateRate(p.sw_prep_price, p.sw_prep_resale, p.sw_prep_maint, p.sw_prep_life, p.sw_prep_hours),
      sw_insp: calculateRate(p.sw_insp_price, p.sw_insp_resale, p.sw_insp_maint, p.sw_insp_life, p.sw_insp_hours),
    };

    const gas_hourly_cost = (p.mat_gas_price / p.mat_gas_capacity) * p.mat_gas_consumption_hourly;
    const consumables_per_job = p.mat_blade_price + p.mat_cleaner_price + p.mat_cloth_price;
    const plate_cost_per_job = p.mat_plate_price / p.mat_plate_life_jobs;

    const getActCostDetail = (prefix, multiplier = 1, label) => {
      if (p[`${prefix}_is_outsourced`]) {
        return { 
          label,
          labor: 0, hw: 0, sw: 0, mat: 0, outsource: p[`${prefix}_ext_cost`] || 0, 
          total: p[`${prefix}_ext_cost`] || 0 
        };
      }

      const time = p[`${prefix}_time`] * multiplier;
      
      const laborAssignments = p[`${prefix}_labor`] || {};
      const hourlyLaborCost = Object.entries(laborAssignments).reduce((sum, [role, qty]) => {
        return sum + ((labor_rates[role] || 0) * qty);
      }, 0);

      const h_rate = hw_rates[p[`${prefix}_hw`]] || 0;
      const s_rate = sw_rates[p[`${prefix}_sw`]] || 0;
      
      return {
        label,
        labor: time * hourlyLaborCost,
        hw: time * h_rate,
        sw: time * s_rate,
        mat: 0,
        outsource: 0,
        total: time * (hourlyLaborCost + h_rate + s_rate)
      };
    };

    const act_design = getActCostDetail('proc_design', 1, 'Design (CAD)');
    const act_dfam = getActCostDetail('proc_dfam', 1, 'DfAM & Slicing'); // Renamed logic
    const act_sim = getActCostDetail('proc_sim', 1, 'Simulation');
    
    // Reverse Engineering / 3D Scan Logic
    let act_scan = { label: '3D Scanning', labor: 0, hw: 0, sw: 0, mat: 0, outsource: 0, total: 0 };
    if (p.proc_reverse_eng) {
        act_scan = getActCostDetail('proc_scan', 1, '3D Scanning');
    }

    const pre_total = act_design.total + act_scan.total + act_dfam.total + act_sim.total;

    const total_job_vol = (p.part_volume_cm3 + p.support_volume_cm3) * count;
    const part_weight_job_kg = (total_job_vol * p.mat_powder_density) / 1000.0;
    
    let time_printing = 0;
    if (p.proc_build_use_est) {
        time_printing = total_job_vol / p.machine_deposition_rate_cm3_h;
    } else {
        time_printing = p.proc_build_manual_time;
    }
    
    let act_build = { label: 'Printing', labor: 0, hw: 0, sw: 0, mat: 0, outsource: 0, total: 0 };
    if (p.proc_build_is_outsourced) {
      act_build.outsource = p.proc_build_ext_cost;
      act_build.total = p.proc_build_ext_cost;
    } else {
      act_build.hw = time_printing * hw_rates['hw_lpbf'];
      act_build.labor = time_printing * (labor_rates['beginner'] * p.operator_monitoring_ratio);
      act_build.total = act_build.hw + act_build.labor;
    }
    
    const act_setup = getActCostDetail('proc_setup', num_build_batches, 'Setup');
    const act_cleanup = getActCostDetail('proc_cleanup', num_build_batches, 'Cleanup');
    
    const total_machine_time_for_gas = time_printing + ((p.proc_setup_time + p.proc_cleanup_time) * num_build_batches);

    const cost_material = (part_weight_job_kg * p.mat_powder_price * p.material_waste_factor) + 
                          (total_machine_time_for_gas * gas_hourly_cost) + 
                          (plate_cost_per_job * num_build_batches) + 
                          (consumables_per_job * num_build_batches); 
    
    const main_total = act_setup.total + act_build.total + act_cleanup.total + cost_material;

    const act_powder = getActCostDetail('proc_powder', num_build_batches, 'Powder Removal');
    const num_ht_batches = Math.ceil(count / p.batch_size_ht);
    const act_ht = getActCostDetail('proc_ht', num_ht_batches, 'Heat Treatment');
    const act_cut = getActCostDetail('proc_cut', count, 'EDM Cut');
    const act_surf = getActCostDetail('proc_surf', count, 'Surface Finish');
    const post_total = act_powder.total + act_ht.total + act_cut.total + act_surf.total;

    // --- Inspection Logic with Sampling Rate ---
    const insp_ratio = (p.insp_sampling_rate !== undefined ? p.insp_sampling_rate : 100) / 100.0;
    const insp_count = Math.max(1, Math.ceil(count * insp_ratio));

    const act_vis = getActCostDetail('proc_vis', insp_count, 'Visual Insp');
    const act_metro = getActCostDetail('proc_metro', insp_count, 'Metrology');
    const act_mech = getActCostDetail('proc_mech', insp_count, 'Mech Test');
    const act_micro = getActCostDetail('proc_micro', insp_count, 'Micro Analysis');
    const insp_total = act_vis.total + act_metro.total + act_mech.total + act_micro.total;

    let act_doc = { label: 'Documentation', labor: 0, hw: 0, sw: 0, mat: 0, outsource: 0, total: 0 };
    let cost_cert_artifact = 0;
    const isCertRequired = p.req_pmi || p.req_cert;

    if (isCertRequired) {
      act_doc = getActCostDetail('proc_doc', 1, 'Documentation');
      
      if (p.cert_artifact_exist) {
          const arti_vol = p.cert_artifact_vol_cm3 * p.cert_artifact_count;
          const arti_weight = (arti_vol * p.mat_powder_density) / 1000.0;
          const arti_print_time = arti_vol / p.machine_deposition_rate_cm3_h;
          const c_mat = (arti_weight * p.mat_powder_price * p.material_waste_factor) + (arti_print_time * gas_hourly_cost);
          const c_design = p.cert_design_time * (labor_rates[p.cert_design_labor] + hw_rates[p.cert_design_hw]);
          const c_build = (p.cert_build_setup_time + arti_print_time) * (labor_rates[p.cert_build_setup_labor] + hw_rates[p.cert_build_setup_hw]);
          const c_post = p.cert_post_time * (labor_rates[p.cert_post_labor] + hw_rates[p.cert_post_hw]);
          const c_insp = p.cert_insp_time * (labor_rates[p.cert_insp_labor] + hw_rates[p.cert_insp_hw]);
          cost_cert_artifact = c_mat + c_design + c_build + c_post + c_insp;
      }
    }
    const cert_total = act_doc.total + cost_cert_artifact;

    const npi_vol = p.npi_artifact_vol_cm3 * p.npi_artifact_count;
    const npi_weight = (npi_vol * p.mat_powder_density) / 1000.0;
    const npi_print_time_calc = npi_vol / p.machine_deposition_rate_cm3_h;
    const npi_mat_cost = (npi_weight * p.mat_powder_price * p.material_waste_factor) + (npi_print_time_calc * gas_hourly_cost);

    const getNpiLaborCost = (laborObj) => {
        return Object.entries(laborObj || {}).reduce((sum, [role, qty]) => sum + ((labor_rates[role] || 0) * qty), 0);
    }

    const raw_npi_design = p.npi_design_time * (getNpiLaborCost(p.npi_design_labor) + hw_rates[p.npi_design_hw] + sw_rates[p.npi_design_sw] || 0);
    const raw_npi_print = (p.npi_print_time) * (getNpiLaborCost(p.npi_print_labor) + hw_rates[p.npi_print_hw]); 
    const raw_npi_analyze = p.npi_analysis_time * (getNpiLaborCost(p.npi_analysis_labor) + hw_rates[p.npi_analysis_hw]);

    const active_design = p.npi_trigger_dfam ? raw_npi_design : 0;
    const active_physical = (p.npi_trigger_sys || p.npi_trigger_mat);
    const active_print = active_physical ? (raw_npi_print + npi_mat_cost) : 0; 
    const active_analyze = active_physical ? raw_npi_analyze : 0;

    const npi_total_cost = active_design + active_print + active_analyze;
    const npi_amortized_cost = p.npi_amortize_jobs > 0 ? npi_total_cost / p.npi_amortize_jobs : npi_total_cost;
    
    const isNpiActive = p.npi_trigger_sys || p.npi_trigger_mat || p.npi_trigger_dfam;
    const final_npi_cost = isNpiActive ? npi_amortized_cost : 0;

    const job_total = pre_total + main_total + post_total + insp_total + cert_total + final_npi_cost;

    // Filter Activities for Pre-Process based on Rev Eng Toggle
    const pre_activities = [act_design];
    if (p.proc_reverse_eng) pre_activities.push(act_scan);
    pre_activities.push(act_dfam);
    pre_activities.push(act_sim);

    return {
      pre: { total: pre_total, activities: pre_activities },
      main: { total: main_total, activities: [act_setup, act_build, act_cleanup], mat: cost_material },
      post: { total: post_total, activities: [act_powder, act_ht, act_cut, act_surf] },
      insp: { total: insp_total, activities: [act_vis, act_metro, act_mech, act_micro] },
      cert: { total: cert_total, activities: [act_doc], artifact: cost_cert_artifact },
      npi: { 
          total: npi_total_cost, 
          amortized: final_npi_cost, 
          active: isNpiActive,
          details: {
              design: active_design,
              print: active_print,
              analyze: active_analyze
          }
      },
      job_total,
      per_part_total: job_total / count,
      debug: { gas_hourly: gas_hourly_cost, plate_job: plate_cost_per_job, cons_job: consumables_per_job, batches: num_build_batches, max_per_batch: auto_max_parts }
    };
};

const initialParams = {
    part_name: "Ti64-Bracket-V1",
    part_count: 1, 
    part_manual_batch_count: 1,
    part_use_auto_batch: true,
    part_volume_cm3: 50.0,
    support_volume_cm3: 10.0, 
    part_dim_pre_x: 50.0, part_dim_pre_y: 50.0, part_dim_pre_z: 50.0,
    part_dim_post_x: 55.0, part_dim_post_y: 55.0, part_dim_post_z: 60.0,
    
    req_pmi: false,
    req_cert: false,
    
    cert_artifact_exist: false,
    cert_artifact_vol_cm3: 15.0, 
    cert_artifact_count: 3,

    npi_trigger_sys: false,
    npi_trigger_mat: false,
    npi_trigger_dfam: false,
    npi_amortize_jobs: 10,
    npi_artifact_vol_cm3: 10.0, 
    npi_artifact_count: 9, 
    npi_design_time: 4.0, npi_design_labor: { engineer: 1 }, npi_design_hw: 'hw_ws_cad', npi_design_sw: 'sw_cad',
    npi_print_time: 8.0, npi_print_labor: { operator: 0.5 }, npi_print_hw: 'hw_lpbf', npi_print_sw: 'none',
    npi_analysis_time: 4.0, npi_analysis_labor: { quality: 1 }, npi_analysis_hw: 'hw_sem', npi_analysis_sw: 'none',
    date_npi: "2025-03-01",

    mat_powder_price: 250.0, mat_powder_material: "Ti-6Al-4V", mat_powder_density: 4.43, 
    mat_powder_bulk_density: 2.5, mat_powder_maker: "AP&C", mat_powder_recycle_yn: "Yes", mat_powder_recycle_rate: 95, mat_powder_mix_ratio: "50:50",
    material_waste_factor: 1.05, 
    mat_plate_price: 300.0, mat_plate_material: "Ti-6Al-4V", mat_plate_density: 4.43, mat_plate_thickness_initial: 20, mat_plate_life_jobs: 10, 
    mat_gas_price: 200.0, mat_gas_type: "Argon", mat_gas_capacity: 100, mat_gas_consumption_hourly: 5.0, 
    mat_blade_price: 50.0, mat_cleaner_price: 5.0, mat_cloth_price: 2.0, 
    date_mat: "2025-01-15",

    labor_rate_beginner: 30.0,
    labor_rate_junior: 50.0,
    labor_rate_senior: 80.0,
    labor_rate_expert: 120.0,
    operator_monitoring_ratio: 0.1,
    date_labor: "2024-12-01",

    hw_lpbf_price: 500000, hw_lpbf_resale: 50000, hw_lpbf_maint: 20000, hw_lpbf_life: 7, hw_lpbf_hours: 3000, hw_lpbf_utility_hourly: 15.0,
    machine_deposition_rate_cm3_h: 15.0,
    hw_sieve_price: 20000, hw_sieve_resale: 2000, hw_sieve_maint: 1000, hw_sieve_life: 10, hw_sieve_hours: 1000,
    hw_depowder_price: 30000, hw_depowder_resale: 3000, hw_depowder_maint: 2000, hw_depowder_life: 10, hw_depowder_hours: 1000,
    hw_dust_col_price: 15000, hw_dust_col_resale: 1000, hw_dust_col_maint: 500, hw_dust_col_life: 10, hw_dust_col_hours: 2000,
    hw_vacuum_price: 5000, hw_vacuum_resale: 0, hw_vacuum_maint: 200, hw_vacuum_life: 5, hw_vacuum_hours: 1000,
    hw_ws_cad_price: 5000, hw_ws_cad_resale: 500, hw_ws_cad_maint: 0, hw_ws_cad_life: 4, hw_ws_cad_hours: 2000,
    hw_ws_slice_price: 5000, hw_ws_slice_resale: 500, hw_ws_slice_maint: 0, hw_ws_slice_life: 4, hw_ws_slice_hours: 2000,
    hw_ws_sim_price: 10000, hw_ws_sim_resale: 1000, hw_ws_sim_maint: 0, hw_ws_sim_life: 4, hw_ws_sim_hours: 2000,
    hw_furnace_price: 100000, hw_furnace_resale: 10000, hw_furnace_maint: 5000, hw_furnace_life: 10, hw_furnace_hours: 4000,
    hw_edm_price: 150000, hw_edm_resale: 15000, hw_edm_maint: 8000, hw_edm_life: 10, hw_edm_hours: 2500,
    hw_surf_price: 50000, hw_surf_resale: 5000, hw_surf_maint: 2000, hw_surf_life: 5, hw_surf_hours: 2000,
    hw_cut_price: 10000, hw_cut_resale: 1000, hw_cut_maint: 500, hw_cut_life: 10, hw_cut_hours: 1000,
    hw_mount_price: 8000, hw_mount_resale: 800, hw_mount_maint: 400, hw_mount_life: 10, hw_mount_hours: 1000,
    hw_polish_price: 12000, hw_polish_resale: 1200, hw_polish_maint: 600, hw_polish_life: 8, hw_polish_hours: 1000,
    hw_ultrasonic_price: 2000, hw_ultrasonic_resale: 0, hw_ultrasonic_maint: 100, hw_ultrasonic_life: 5, hw_ultrasonic_hours: 1000,
    hw_om_price: 20000, hw_om_resale: 2000, hw_om_maint: 1000, hw_om_life: 10, hw_om_hours: 1000,
    hw_sem_price: 150000, hw_sem_resale: 30000, hw_sem_maint: 10000, hw_sem_life: 10, hw_sem_hours: 1500,
    hw_insp_pc_price: 3000, hw_insp_pc_resale: 300, hw_insp_pc_maint: 0, hw_insp_pc_life: 4, hw_insp_pc_hours: 2000, 
    hw_stress_price: 80000, hw_stress_resale: 8000, hw_stress_maint: 4000, hw_stress_life: 10, hw_stress_hours: 1000,
    hw_ct_price: 300000, hw_ct_resale: 50000, hw_ct_maint: 20000, hw_ct_life: 8, hw_ct_hours: 2000,
    hw_utm_price: 100000, hw_utm_resale: 10000, hw_utm_maint: 5000, hw_utm_life: 15, hw_utm_hours: 1000,
    hw_hardness_price: 15000, hw_hardness_resale: 1500, hw_hardness_maint: 500, hw_hardness_life: 15, hw_hardness_hours: 1000,
    hw_cmm_price: 120000, hw_cmm_resale: 12000, hw_cmm_maint: 6000, hw_cmm_life: 8, hw_cmm_hours: 2000,
    date_hw: "2025-02-10",

    hw_lpbf_spec_build_x: 250, hw_lpbf_spec_build_y: 250, hw_lpbf_spec_build_z: 300, hw_lpbf_spec_laser_type: "Fiber Laser",
    hw_lpbf_spec_laser_count: 1, hw_lpbf_spec_laser_power_max: 500, hw_lpbf_spec_temp_ctrl: true, hw_lpbf_spec_monitoring: true,
    hw_lpbf_spec_power_rating: 5.0, hw_lpbf_spec_powder_vol: 20, 

    sw_cad_price: 5000, sw_cad_resale: 0, sw_cad_maint: 0, sw_cad_life: 1, sw_cad_hours: 2000,
    sw_sim_price: 15000, sw_sim_resale: 0, sw_sim_maint: 0, sw_sim_life: 1, sw_sim_hours: 1000,
    sw_prep_price: 8000, sw_prep_resale: 0, sw_prep_maint: 0, sw_prep_life: 1, sw_prep_hours: 2000,
    sw_insp_price: 10000, sw_insp_resale: 0, sw_insp_maint: 0, sw_insp_life: 1, sw_insp_hours: 1000,
    date_sw: "2024-11-20",

    // --- PRE-PROCESS: Design, DfAM, Sim ---
    proc_design_is_outsourced: false, proc_design_ext_cost: 0, proc_design_lead_time: 0,
    proc_design_time: 2.0, proc_design_labor: { senior: 1 }, proc_design_hw: 'hw_ws_cad', proc_design_sw: 'sw_cad',
    
    // Reverse Engineering
    proc_reverse_eng: false, 
    proc_scan_is_outsourced: false, proc_scan_ext_cost: 0, proc_scan_lead_time: 0,
    proc_scan_time: 1.0, proc_scan_labor: { technician: 1 }, proc_scan_hw: 'hw_cmm', proc_scan_sw: 'sw_insp',

    // DfAM (incl Slicing)
    proc_dfam_is_outsourced: false, proc_dfam_ext_cost: 0, proc_dfam_lead_time: 0,
    proc_dfam_time: 1.0, proc_dfam_labor: { junior: 1 }, proc_dfam_hw: 'hw_ws_slice', proc_dfam_sw: 'sw_prep',

    proc_sim_is_outsourced: false, proc_sim_ext_cost: 0, proc_sim_lead_time: 0,
    proc_sim_time: 4.0, proc_sim_labor: { senior: 1 }, proc_sim_hw: 'hw_ws_sim', proc_sim_sw: 'sw_sim',
    
    // OLD proc_prep (Renamed to DfAM conceptually but keys above replace it) - Keeping keys just in case but we use proc_dfam now
    // Actually we will map old proc_prep to new proc_dfam in logic if needed, but here we used new keys.

    proc_build_is_outsourced: false, proc_build_ext_cost: 0, proc_build_lead_time: 0, 
    proc_build_use_est: true, proc_build_manual_time: 10.0,

    proc_setup_is_outsourced: false, proc_setup_ext_cost: 0, proc_setup_lead_time: 0,
    proc_setup_time: 1.5, proc_setup_labor: { junior: 1 }, proc_setup_hw: 'hw_lpbf', proc_setup_sw: 'none',
    
    proc_cleanup_is_outsourced: false, proc_cleanup_ext_cost: 0, proc_cleanup_lead_time: 0,
    proc_cleanup_time: 1.0, proc_cleanup_labor: { beginner: 1 }, proc_cleanup_hw: 'hw_peri', proc_cleanup_sw: 'none',

    proc_powder_is_outsourced: false, proc_powder_ext_cost: 0, proc_powder_lead_time: 0,
    proc_powder_time: 0.5, proc_powder_labor: { beginner: 1 }, proc_powder_hw: 'hw_peri', proc_powder_sw: 'none',
    
    proc_ht_is_outsourced: false, proc_ht_ext_cost: 0, proc_ht_lead_time: 0,
    proc_ht_time: 10.0, proc_ht_labor: {}, proc_ht_hw: 'hw_furnace', proc_ht_sw: 'none',
    batch_size_ht: 10,
    
    proc_cut_is_outsourced: false, proc_cut_ext_cost: 0, proc_cut_lead_time: 0,
    proc_cut_time: 0.5, proc_cut_labor: { junior: 1 }, proc_cut_hw: 'hw_edm', proc_cut_sw: 'none',
    
    proc_surf_is_outsourced: false, proc_surf_ext_cost: 0, proc_surf_lead_time: 0,
    proc_surf_time: 1.0, proc_surf_labor: { junior: 1 }, proc_surf_hw: 'hw_surf', proc_surf_sw: 'none',
    
    cost_external_hip_per_kg: 50.0, min_charge_hip: 300.0,

    // --- INSPECTION SETTINGS ---
    insp_sampling_rate: 100, // Default 100%

    proc_vis_is_outsourced: false, proc_vis_ext_cost: 0, proc_vis_lead_time: 0,
    proc_vis_time: 0.2, proc_vis_labor: { senior: 1 }, proc_vis_hw: 'hw_om', proc_vis_sw: 'none',
    
    proc_metro_is_outsourced: false, proc_metro_ext_cost: 0, proc_metro_lead_time: 0,
    proc_metro_time: 0.5, proc_metro_labor: { senior: 1 }, proc_metro_hw: 'hw_cmm', proc_metro_sw: 'sw_insp',
    
    proc_mech_is_outsourced: false, proc_mech_ext_cost: 0, proc_mech_lead_time: 0,
    proc_mech_time: 1.0, proc_mech_labor: { junior: 1 }, proc_mech_hw: 'hw_utm', proc_mech_sw: 'none',
    
    proc_micro_is_outsourced: false, proc_micro_ext_cost: 0, proc_micro_lead_time: 0,
    proc_micro_time: 0.5, proc_micro_labor: { expert: 1 }, proc_micro_hw: 'hw_sem', proc_micro_sw: 'none',

    proc_doc_is_outsourced: false, proc_doc_ext_cost: 0, proc_doc_lead_time: 0,
    proc_doc_time: 1.0, proc_doc_labor: { senior: 1 }, proc_doc_hw: 'hw_ws_cad', proc_doc_sw: 'none',
    
    cert_design_time: 0.5, cert_design_labor: { engineer: 1 }, cert_design_hw: 'hw_ws_cad',
    cert_build_setup_time: 0.5, cert_build_setup_labor: { operator: 0.5 }, cert_build_setup_hw: 'hw_lpbf',
    cert_post_time: 0.5, cert_post_labor: { technician: 1 }, cert_post_hw: 'hw_cut',
    cert_insp_time: 1.0, cert_insp_labor: { quality: 1 }, cert_insp_hw: 'hw_utm',

    proc_layer_thickness: 30, proc_scan_speed: 1000, proc_laser_power: 200, proc_hatch_dist: 0.1, proc_feed_rate: 0, 
};

function LPBFCostDashboard() {
  const [scenarios, setScenarios] = useState(() => {
    // 1. Try to load from localStorage
    const saved = localStorage.getItem('lpbf_cost_scenarios');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
    // 2. Default to one scenario
    return [{ id: 1, name: 'Base Scenario (Default)', params: initialParams, created: new Date().toISOString() }];
  });

  const [activeScenarioId, setActiveScenarioId] = useState(() => {
     return scenarios && scenarios.length > 0 ? scenarios[0].id : 1;
  });

  const [activeTab, setActiveTab] = useState('summary');
  const [hwSectionOpen, setHwSectionOpen] = useState({
    lpbf: true, ws: false, post: false, prep: false, insp: false
  });
  const [expandedActivity, setExpandedActivity] = useState(null);
  const fileInputRef = useRef(null);

  // --- Derived State for Active Scenario ---
  const activeScenario = scenarios.find(s => s.id === activeScenarioId) || scenarios[0];
  const params = activeScenario.params;
  const results = useMemo(() => calculateTotalCostLogic(params), [params]);

  // --- Auto Save Effect ---
  useEffect(() => {
    localStorage.setItem('lpbf_cost_scenarios', JSON.stringify(scenarios));
  }, [scenarios]);


  // --- Scenario Management Functions ---
  const updateParam = (key, val) => {
    setScenarios(prev => prev.map(sc => 
      sc.id === activeScenarioId 
        ? { ...sc, params: { ...sc.params, [key]: val }, lastModified: new Date().toISOString() } 
        : sc
    ));
  };

  const addScenario = () => {
    const newId = Math.max(...scenarios.map(s => s.id), 0) + 1;
    const newScenario = {
      id: newId,
      name: `New Scenario ${newId}`,
      params: JSON.parse(JSON.stringify(initialParams)), // Deep copy default
      created: new Date().toISOString()
    };
    setScenarios([...scenarios, newScenario]);
    setActiveScenarioId(newId);
  };

  const duplicateScenario = (id) => {
    const source = scenarios.find(s => s.id === id);
    if (!source) return;
    const newId = Math.max(...scenarios.map(s => s.id), 0) + 1;
    const newScenario = {
      id: newId,
      name: `${source.name} (Copy)`,
      params: JSON.parse(JSON.stringify(source.params)), // Deep copy params
      created: new Date().toISOString()
    };
    setScenarios([...scenarios, newScenario]);
    setActiveScenarioId(newId);
  };

  const deleteScenario = (id) => {
    if (scenarios.length <= 1) {
      alert("At least one scenario is required.");
      return;
    }
    const newScenarios = scenarios.filter(s => s.id !== id);
    setScenarios(newScenarios);
    if (activeScenarioId === id) {
      setActiveScenarioId(newScenarios[0].id);
    }
  };

  const renameScenario = (id, newName) => {
    setScenarios(prev => prev.map(sc => sc.id === id ? { ...sc, name: newName } : sc));
  };

  // --- File I/O Functions ---
  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scenarios, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `LPBF_Cost_Model_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        if (Array.isArray(json) && json.length > 0 && json[0].params) {
          setScenarios(json);
          setActiveScenarioId(json[0].id);
          alert("Data loaded successfully!");
        } else {
          alert("Invalid file format. Expected an array of scenario objects.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
    event.target.value = null; // Reset input
  };


  // --- Helper View for Comparison ---
  const renderComparison = () => {
    const compResults = scenarios.map(sc => ({
      id: sc.id,
      name: sc.name,
      res: calculateTotalCostLogic(sc.params)
    }));

    const metrics = [
      { label: 'Per Part Cost', key: 'per_part_total', format: c => `$${c.toFixed(2)}` },
      { label: 'Total Job Cost', key: 'job_total', format: c => `$${c.toFixed(2)}` },
      { label: 'Pre-Processing', key: 'pre.total', format: c => `$${c.toFixed(2)}` },
      { label: 'Main Process', key: 'main.total', format: c => `$${c.toFixed(2)}` },
      { label: 'Post-Processing', key: 'post.total', format: c => `$${c.toFixed(2)}` },
      { label: 'Inspection', key: 'insp.total', format: c => `$${c.toFixed(2)}` },
      { label: 'Cert/Qual', key: 'cert.total', format: c => `$${c.toFixed(2)}` },
      { label: 'NPI Amortization', key: 'npi.amortized', format: c => `$${c.toFixed(2)}` },
      { label: 'Material Cost', key: 'main.mat', format: c => `$${c.toFixed(2)}` },
      { label: 'Batches', key: 'debug.batches', format: c => c },
    ];

    const getValue = (obj, path) => path.split('.').reduce((o, i) => o[i], obj);

    return (
      <div className="space-y-6 animate-in fade-in">
        <div className="bg-white p-4 rounded-lg shadow border overflow-x-auto">
          <table className="min-w-full text-sm text-left text-slate-600">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b">
              <tr>
                <th className="px-4 py-3 min-w-[150px]">Metric</th>
                {compResults.map(sc => (
                   <th key={sc.id} className={`px-4 py-3 min-w-[150px] ${sc.id === activeScenarioId ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-500' : ''}`}>
                     {sc.name}
                     {sc.id === activeScenarioId && <span className="ml-1 text-[10px] text-blue-500">(Active)</span>}
                   </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.map((metric, idx) => {
                // Find min value for highlighting
                const vals = compResults.map(sc => getValue(sc.res, metric.key));
                const minVal = Math.min(...vals);
                
                return (
                  <tr key={metric.label} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    <td className="px-4 py-3 font-medium text-slate-700">{metric.label}</td>
                    {compResults.map((sc, i) => {
                      const val = vals[i];
                      const isBest = val === minVal && val > 0 && metric.key !== 'debug.batches';
                      return (
                        <td key={sc.id} className={`px-4 py-3 font-mono ${isBest ? 'text-green-600 font-bold bg-green-50/50' : ''}`}>
                          {metric.format(val)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
                <SectionHeader icon={BarChart2} title="Cost Composition Comparison" />
                <div className="h-48 flex items-end justify-around gap-4 p-4 border-b border-dashed border-slate-200">
                    {compResults.map(sc => {
                        const maxVal = Math.max(...compResults.map(c => c.res.per_part_total));
                        const heightPct = (sc.res.per_part_total / maxVal) * 100;
                        return (
                            <div key={sc.id} className="flex flex-col items-center gap-2 flex-1 group relative">
                                <div className="text-xs font-bold text-slate-700 mb-1 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-6 bg-slate-800 text-white px-1.5 py-0.5 rounded">
                                    ${sc.res.per_part_total.toFixed(0)}
                                </div>
                                <div className="w-full max-w-[60px] bg-blue-500 rounded-t hover:bg-blue-600 transition-all relative overflow-hidden" style={{ height: `${heightPct}%` }}>
                                    <div className="absolute bottom-0 w-full bg-indigo-500" style={{ height: `${(sc.res.main.mat / sc.res.per_part_total) * 100}%` }} title="Material"></div>
                                </div>
                                <div className="text-[10px] text-center font-medium truncate w-full" title={sc.name}>{sc.name}</div>
                            </div>
                        )
                    })}
                </div>
                <div className="flex gap-4 justify-center mt-2 text-[10px] text-slate-500">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-indigo-500"></div>Material</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500"></div>Process & Labor</div>
                </div>
            </Card>
        </div>
      </div>
    );
  };


  // --- Existing Render Logic Helpers ---
  const sensitivityData = useMemo(() => {
    const p = params;
    const partBoxVol = (p.part_dim_post_x || 1) * (p.part_dim_post_y || 1) * (p.part_dim_post_z || 1); 
    const buildVol = p.hw_lpbf_spec_build_x * p.hw_lpbf_spec_build_y * p.hw_lpbf_spec_build_z; 
    const maxTheoretical = Math.floor((buildVol * 0.8) / partBoxVol);
    const maxLimit = maxTheoretical > 0 && maxTheoretical < 1000 ? maxTheoretical : 50; 
    
    const dataPoints = [];
    const step = Math.max(1, Math.floor(maxLimit / 10)); 
    
    for (let i = 1; i <= maxLimit; i += step) {
      const simParams = { ...p, part_use_auto_batch: true }; 
      const res = calculateTotalCostLogic(simParams, i); 
      dataPoints.push({ x: i, y: res.per_part_total });
    }
    if (dataPoints.length > 0 && dataPoints[dataPoints.length-1].x !== maxLimit) {
       const simParams = { ...p, part_use_auto_batch: true };
       const res = calculateTotalCostLogic(simParams, maxLimit);
       dataPoints.push({ x: maxLimit, y: res.per_part_total });
    }
    return dataPoints;
  }, [results]);

  const toggleHwSection = (sec) => setHwSectionOpen(prev => ({ ...prev, [sec]: !prev[sec] }));
  const formatCurrency = (val) => `$${val.toFixed(2)}`;

  const laborOpts = [
    { id: 'beginner', label: 'Beginner' }, 
    { id: 'junior', label: 'Junior' },
    { id: 'senior', label: 'Senior' }, 
    { id: 'expert', label: 'Expert' },
    { id: 'operator', label: 'Operator' },
    { id: 'engineer', label: 'Engineer' },
    { id: 'technician', label: 'Technician' },
    { id: 'quality', label: 'Quality' },
  ];
  const currentLaborRates = {
    beginner: params.labor_rate_beginner, junior: params.labor_rate_junior,
    senior: params.labor_rate_senior, expert: params.labor_rate_expert
  };
  const hwOpts = [
    { id: 'hw_lpbf', label: 'LPBF Machine' }, { id: 'hw_ws_cad', label: 'CAD WS' }, { id: 'hw_ws_sim', label: 'Sim WS' },
    { id: 'hw_ws_slice', label: 'Slice WS' }, { id: 'hw_peri', label: 'Peripherals' }, { id: 'hw_furnace', label: 'Furnace' },
    { id: 'hw_edm', label: 'EDM' }, { id: 'hw_surf', label: 'Surf. Finish' }, { id: 'hw_cut', label: 'Cutter' },
    { id: 'hw_om', label: 'Optical Micro' }, { id: 'hw_sem', label: 'SEM' }, { id: 'hw_cmm', label: 'CMM' }, { id: 'hw_utm', label: 'UTM' }
  ];
  const swOpts = [
    { id: 'sw_cad', label: 'CAD SW' }, { id: 'sw_sim', label: 'Sim SW' }, { id: 'sw_prep', label: 'Prep SW' }, { id: 'sw_insp', label: 'Insp SW' }
  ];

  const renderProcessDetails = (prefix, title, countMultiplier = 1) => {
    const mapPrefixToResult = {
      'proc_design': results.pre.activities[0], 
      'proc_scan': results.pre.activities[1], // May be scan or dfam depending on order, but we access via array index in UI anyway? No, map logic is safer.
      'proc_dfam': results.pre.activities.find(a => a.label === 'DfAM & Slicing'),
      'proc_sim': results.pre.activities.find(a => a.label === 'Simulation'),
      // Fix mapping logic for array variability
      
      'proc_setup': results.main.activities[0], 'proc_cleanup': results.main.activities[2], 
      'proc_powder': results.post.activities[0], 'proc_ht': results.post.activities[1], 'proc_cut': results.post.activities[2], 'proc_surf': results.post.activities[3],
      'proc_vis': results.insp.activities[0], 'proc_metro': results.insp.activities[1], 'proc_mech': results.insp.activities[2], 'proc_micro': results.insp.activities[3],
      'proc_doc': results.cert.activities[0]
    };
    
    // Safety check for dynamic array finding
    let activityResult = mapPrefixToResult[prefix];
    if (!activityResult) {
        // Fallback or specific search
        if (prefix === 'proc_scan') activityResult = results.pre.activities.find(a => a.label === '3D Scanning');
    }

    const costDisplay = activityResult ? activityResult.total : 0;

    return (
      <ProcessActivityRow 
        title={`${title} ${countMultiplier > 1 ? '(x' + countMultiplier + ')' : ''}`}
        prefix={prefix} 
        params={params} 
        updateParam={updateParam}
        options={{ labor: laborOpts, hw: hwOpts, sw: swOpts }}
        laborRates={currentLaborRates}
        calculatedCost={costDisplay}
      />
    );
  };

  const renderSummary = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in">
      <Card className="md:col-span-2 bg-white border border-slate-200 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Per Part Cost</h2>
        <div className="text-5xl font-extrabold text-blue-700 mb-2">{formatCurrency(results.per_part_total)}</div>
        <div className="text-sm text-slate-500 mt-1 font-medium">
           Total Job Cost: <span className="text-slate-700 font-bold">{formatCurrency(results.job_total)}</span> ({params.part_count} parts)
        </div>
        
        <div className="mt-4 pt-3 border-t border-slate-100 flex gap-4 text-xs text-slate-500">
           <div className="flex items-center gap-1">
             <Grid className="w-4 h-4 text-slate-400"/>
             <span>Parts/Batch: <strong>{results.debug.max_per_batch}</strong></span>
           </div>
           <div className="flex items-center gap-1">
             <Layers className="w-4 h-4 text-slate-400"/>
             <span>Total Batches: <strong>{results.debug.batches}</strong></span>
           </div>
           {(params.req_pmi || params.req_cert) && (
             <div className="flex gap-2 ml-auto">
               {params.req_pmi && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded border border-blue-200 font-bold">PMI</span>}
               {params.req_cert && <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-bold">Cert</span>}
             </div>
           )}
        </div>
      </Card>

      <Card>
        <h3 className="font-bold text-lg mb-4 text-slate-700">Phase Breakdown</h3>
         <div className="space-y-3">
          {[
            { label: 'Pre-Processing', val: results.pre.total, color: 'bg-indigo-500' },
            { label: 'Main Process', val: results.main.total, color: 'bg-blue-500' },
            { label: 'Post-Processing', val: results.post.total, color: 'bg-cyan-500' },
            { label: 'Inspection', val: results.insp.total, color: 'bg-teal-500' },
            { label: 'Cert/Qual', val: results.cert.total, color: 'bg-emerald-500' },
            { label: 'NPI Amortization', val: results.npi.amortized, color: 'bg-amber-500' }
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-sm mb-1 font-medium text-slate-700">
                <span>{item.label}</span>
                <span>{formatCurrency(item.val)} ({((item.val/results.job_total)*100).toFixed(1)}%)</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5">
                <div className={`${item.color} h-2.5 rounded-full`} style={{ width: `${(item.val/results.job_total)*100}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
      
      <Card className="md:col-span-2">
        <h3 className="font-bold text-lg mb-4 text-slate-700">Detailed Activity Cost Report</h3>
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full text-sm text-left text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b">
              <tr>
                <th className="px-4 py-2">Phase / Activity</th>
                <th className="px-4 py-2 text-right">Cost</th>
                <th className="px-4 py-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { phase: 'Pre-Processing', acts: results.pre.activities },
                { phase: 'Main Process', acts: results.main.activities, extraLabel: 'Material', extraVal: results.main.mat },
                { phase: 'Post-Processing', acts: results.post.activities },
                { phase: 'Inspection', acts: results.insp.activities },
                { phase: 'Certification', acts: results.cert.activities, extraLabel: 'Test Artifact', extraVal: results.cert.artifact },
                { phase: 'NPI / Setup', acts: [], extraLabel: 'NPI Amortization', extraVal: results.npi.amortized }
              ].map((group, idx) => (
                <React.Fragment key={idx}>
                  <tr className="bg-slate-50/50">
                    <td colSpan="3" className="px-4 py-2 font-bold text-slate-800 text-xs uppercase tracking-wide">{group.phase}</td>
                  </tr>
                  {group.acts.map((act, i) => (
                    <React.Fragment key={i}>
                      <tr 
                        className={`hover:bg-blue-50 transition-colors cursor-pointer ${expandedActivity === act.label ? 'bg-blue-50' : ''}`}
                        onClick={() => setExpandedActivity(expandedActivity === act.label ? null : act.label)}
                      >
                        <td className="px-4 py-2 pl-8 flex items-center gap-2">
                          {act.label}
                          {expandedActivity === act.label ? <ChevronDown className="w-3 h-3 text-blue-500"/> : <ChevronRight className="w-3 h-3 text-slate-400"/>}
                        </td>
                        <td className="px-4 py-2 text-right font-medium">{formatCurrency(act.total)}</td>
                        <td className="px-4 py-2 text-center text-xs text-blue-500">Details</td>
                      </tr>
                      {expandedActivity === act.label && (
                        <tr>
                          <td colSpan="3" className="px-4 py-4 bg-slate-50 border-y">
                            <div className="flex flex-col md:flex-row items-center justify-around gap-6">
                              <SimpleDonutChart data={[
                                { label: 'Labor', value: act.labor, color: '#6366f1' },
                                { label: 'Hardware', value: act.hw, color: '#f59e0b' },
                                { label: 'Software', value: act.sw, color: '#10b981' },
                                { label: 'Outsource', value: act.outsource, color: '#ef4444' },
                              ]} />
                              <div className="text-xs text-slate-500 space-y-1">
                                <p><strong>Cost Components:</strong></p>
                                <p>Labor: {formatCurrency(act.labor)}</p>
                                <p>Hardware: {formatCurrency(act.hw)}</p>
                                <p>Software: {formatCurrency(act.sw)}</p>
                                {act.outsource > 0 && <p className="text-red-600 font-bold">Outsource: {formatCurrency(act.outsource)}</p>}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                  {group.extraLabel && (
                      <tr className="bg-slate-100/50">
                        <td className="px-4 py-2 pl-8 italic text-slate-500">{group.extraLabel}</td>
                        <td className="px-4 py-2 text-right font-medium text-slate-600">{formatCurrency(group.extraVal)}</td>
                        <td className="px-4 py-2"></td>
                      </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="md:col-span-2">
        <SectionHeader icon={BarChart2} title="Sensitivity Analysis: Economies of Scale" />
        <div className="p-4">
          <div className="h-64 w-full">
            <SensitivityLineChart data={sensitivityData} />
          </div>
          <div className="mt-4 text-xs text-center text-slate-500">
            Analysis simulates part count from 1 up to {sensitivityData[sensitivityData.length-1]?.x} (Max Nesting Limit) based on Part Dimensions.
          </div>
        </div>
      </Card>
    </div>
  );

  const renderPartTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={FileText} title="Part & Batch Setup" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <InputGroup label="Part Name" type="text" value={params.part_name} onChange={(v) => updateParam('part_name', v)} unit="" />
          <InputGroup label="Parts (Job Qty)" value={params.part_count} onChange={(v) => updateParam('part_count', v)} unit="ea" min={1} />
          <CheckboxGroup label="Auto Batch Based on Build Size" checked={params.part_use_auto_batch} onChange={(v) => updateParam('part_use_auto_batch', v)} />
          {!params.part_use_auto_batch && (
            <InputGroup label="Manual Batch Count" value={params.part_manual_batch_count} onChange={(v) => updateParam('part_manual_batch_count', v)} unit="batches" min={1} />
          )}
          <InputGroup label="Part Volume" value={params.part_volume_cm3} onChange={(v) => updateParam('part_volume_cm3', v)} unit="cm3" step={0.1} />
          <InputGroup label="Support Volume" value={params.support_volume_cm3} onChange={(v) => updateParam('support_volume_cm3', v)} unit="cm3" step={0.1} />
          <InputGroup label="Pre-Build Dim X" value={params.part_dim_pre_x} onChange={(v) => updateParam('part_dim_pre_x', v)} unit="mm" />
          <InputGroup label="Pre-Build Dim Y" value={params.part_dim_pre_y} onChange={(v) => updateParam('part_dim_pre_y', v)} unit="mm" />
          <InputGroup label="Pre-Build Dim Z" value={params.part_dim_pre_z} onChange={(v) => updateParam('part_dim_pre_z', v)} unit="mm" />
          <InputGroup label="Post-Build Dim X" value={params.part_dim_post_x} onChange={(v) => updateParam('part_dim_post_x', v)} unit="mm" />
          <InputGroup label="Post-Build Dim Y" value={params.part_dim_post_y} onChange={(v) => updateParam('part_dim_post_y', v)} unit="mm" />
          <InputGroup label="Post-Build Dim Z" value={params.part_dim_post_z} onChange={(v) => updateParam('part_dim_post_z', v)} unit="mm" />
        </div>
      </Card>

      <Card>
        <SectionHeader icon={FileCheck} title="Quality & Certification Needs" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <CheckboxGroup label="PMI Required" checked={params.req_pmi} onChange={(v) => updateParam('req_pmi', v)} />
          <CheckboxGroup label="Certification Required" checked={params.req_cert} onChange={(v) => updateParam('req_cert', v)} />
          <CheckboxGroup label="Certification Artifact Needed" checked={params.cert_artifact_exist} onChange={(v) => updateParam('cert_artifact_exist', v)} />
          {params.cert_artifact_exist && (
            <>
              <InputGroup label="Artifact Volume" value={params.cert_artifact_vol_cm3} onChange={(v) => updateParam('cert_artifact_vol_cm3', v)} unit="cm3" step={0.1} />
              <InputGroup label="Artifact Count" value={params.cert_artifact_count} onChange={(v) => updateParam('cert_artifact_count', v)} unit="ea" min={0} />
            </>
          )}
        </div>
      </Card>
    </div>
  );

  const renderPreTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Settings} title="Pre-Processing Activities" />
        <CheckboxGroup label="Reverse Engineering / 3D Scan" checked={params.proc_reverse_eng} onChange={(v) => updateParam('proc_reverse_eng', v)} />
        {renderProcessDetails('proc_design', 'Design (CAD)')}
        {params.proc_reverse_eng && renderProcessDetails('proc_scan', '3D Scanning')}
        {renderProcessDetails('proc_dfam', 'DfAM & Slicing')}
        {renderProcessDetails('proc_sim', 'Simulation')}
      </Card>
    </div>
  );

  const renderMainTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Printer} title="Printing / Main Process" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <CheckboxGroup label="Estimate Print Time from Deposition Rate" checked={params.proc_build_use_est} onChange={(v) => updateParam('proc_build_use_est', v)} />
          <InputGroup label="Deposition Rate" value={params.machine_deposition_rate_cm3_h} onChange={(v) => updateParam('machine_deposition_rate_cm3_h', v)} unit="cm3/h" step={0.1} />
          <InputGroup label="Manual Print Time (fallback)" value={params.proc_build_manual_time} onChange={(v) => updateParam('proc_build_manual_time', v)} unit="hr" step={0.1} />
          <InputGroup label="Operator Monitor Ratio" value={params.operator_monitoring_ratio} onChange={(v) => updateParam('operator_monitoring_ratio', v)} unit="hr/hr" step={0.01} />
          <CheckboxGroup label="Outsource Printing" checked={params.proc_build_is_outsourced} onChange={(v) => updateParam('proc_build_is_outsourced', v)} />
          {params.proc_build_is_outsourced ? (
            <>
              <InputGroup label="Outsource Quote" value={params.proc_build_ext_cost} onChange={(v) => updateParam('proc_build_ext_cost', v)} unit="$" />
              <InputGroup label="Lead Time" value={params.proc_build_lead_time || 0} onChange={(v) => updateParam('proc_build_lead_time', v)} unit="days" />
            </>
          ) : (
            <div className="text-sm text-slate-600 bg-blue-50 border border-blue-100 rounded p-3">
              Estimated Print Cost: <span className="font-bold text-blue-700">${(results.main.activities?.[1]?.total || 0).toFixed(2)}</span>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <SectionHeader icon={Hammer} title="Setup & Cleanup" />
        {renderProcessDetails('proc_setup', 'Setup', results.debug?.batches || 1)}
        {renderProcessDetails('proc_cleanup', 'Cleanup', results.debug?.batches || 1)}
      </Card>
    </div>
  );

  const renderPostTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Wrench} title="Post-Processing" />
        {renderProcessDetails('proc_powder', 'Powder Removal', results.debug?.batches || 1)}
        {renderProcessDetails('proc_ht', 'Heat Treatment', Math.max(1, Math.ceil(params.part_count / params.batch_size_ht)))}
        {renderProcessDetails('proc_cut', 'EDM Cut', params.part_count)}
        {renderProcessDetails('proc_surf', 'Surface Finish', params.part_count)}
      </Card>
    </div>
  );

  const renderInspTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Microscope} title="Inspection & Testing" />
        <InputGroup label="Sampling Rate" value={params.insp_sampling_rate} onChange={(v) => updateParam('insp_sampling_rate', v)} unit="%" step={1} />
        {renderProcessDetails('proc_vis', 'Visual Inspection')}
        {renderProcessDetails('proc_metro', 'Metrology')}
        {renderProcessDetails('proc_mech', 'Mechanical Test')}
        {renderProcessDetails('proc_micro', 'Micro Analysis')}
      </Card>
    </div>
  );

  const renderCertTab = () => {
    const certLabor = (val, fallback) => (typeof val === 'string' ? val : Object.keys(val || {})[0] || fallback);
    return (
      <div className="space-y-4 animate-in fade-in">
        <Card>
          <SectionHeader icon={FileBadge} title="Certification & Documentation" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <CheckboxGroup label="PMI Required" checked={params.req_pmi} onChange={(v) => updateParam('req_pmi', v)} />
            <CheckboxGroup label="Certification Required" checked={params.req_cert} onChange={(v) => updateParam('req_cert', v)} />
            <CheckboxGroup label="Documentation Outsource" checked={params.proc_doc_is_outsourced} onChange={(v) => updateParam('proc_doc_is_outsourced', v)} />
            {renderProcessDetails('proc_doc', 'Documentation')}
          </div>
        </Card>

        <Card>
          <SectionHeader icon={FileBadge} title="Certification Tasks" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <InputGroup label="Artifact Volume" value={params.cert_artifact_vol_cm3} onChange={(v) => updateParam('cert_artifact_vol_cm3', v)} unit="cm3" step={0.1} />
            <InputGroup label="Artifact Count" value={params.cert_artifact_count} onChange={(v) => updateParam('cert_artifact_count', v)} unit="ea" />
            <InputGroup label="Design Time" value={params.cert_design_time} onChange={(v) => updateParam('cert_design_time', v)} unit="hr" step={0.1} />
            <SelectGroup label="Design Labor" value={certLabor(params.cert_design_labor, 'engineer')} options={laborOpts} onChange={(v) => updateParam('cert_design_labor', v)} />
            <SelectGroup label="Design Hardware" value={params.cert_design_hw || 'hw_ws_cad'} options={hwOpts} onChange={(v) => updateParam('cert_design_hw', v)} />

            <InputGroup label="Build Setup Time" value={params.cert_build_setup_time} onChange={(v) => updateParam('cert_build_setup_time', v)} unit="hr" step={0.1} />
            <SelectGroup label="Build Labor" value={certLabor(params.cert_build_setup_labor, 'operator')} options={laborOpts} onChange={(v) => updateParam('cert_build_setup_labor', v)} />
            <SelectGroup label="Build Hardware" value={params.cert_build_setup_hw || 'hw_lpbf'} options={hwOpts} onChange={(v) => updateParam('cert_build_setup_hw', v)} />

            <InputGroup label="Post Time" value={params.cert_post_time} onChange={(v) => updateParam('cert_post_time', v)} unit="hr" step={0.1} />
            <SelectGroup label="Post Labor" value={certLabor(params.cert_post_labor, 'technician')} options={laborOpts} onChange={(v) => updateParam('cert_post_labor', v)} />
            <SelectGroup label="Post Hardware" value={params.cert_post_hw || 'hw_cut'} options={hwOpts} onChange={(v) => updateParam('cert_post_hw', v)} />

            <InputGroup label="Inspection Time" value={params.cert_insp_time} onChange={(v) => updateParam('cert_insp_time', v)} unit="hr" step={0.1} />
            <SelectGroup label="Inspection Labor" value={certLabor(params.cert_insp_labor, 'quality')} options={laborOpts} onChange={(v) => updateParam('cert_insp_labor', v)} />
            <SelectGroup label="Inspection Hardware" value={params.cert_insp_hw || 'hw_utm'} options={hwOpts} onChange={(v) => updateParam('cert_insp_hw', v)} />
          </div>
        </Card>
      </div>
    );
  };

  const renderNpiTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Lightbulb} title="NPI / Validation Artifacts" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <CheckboxGroup label="System Change" checked={params.npi_trigger_sys} onChange={(v) => updateParam('npi_trigger_sys', v)} />
          <CheckboxGroup label="Material Change" checked={params.npi_trigger_mat} onChange={(v) => updateParam('npi_trigger_mat', v)} />
          <CheckboxGroup label="DfAM Change" checked={params.npi_trigger_dfam} onChange={(v) => updateParam('npi_trigger_dfam', v)} />
          <InputGroup label="Amortize Over Jobs" value={params.npi_amortize_jobs} onChange={(v) => updateParam('npi_amortize_jobs', v)} unit="jobs" min={1} />
          <InputGroup label="Artifact Volume" value={params.npi_artifact_vol_cm3} onChange={(v) => updateParam('npi_artifact_vol_cm3', v)} unit="cm3" step={0.1} />
          <InputGroup label="Artifact Count" value={params.npi_artifact_count} onChange={(v) => updateParam('npi_artifact_count', v)} unit="ea" />
        </div>
      </Card>

      <Card>
        <SectionHeader icon={Beaker} title="NPI Effort Breakdown" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <InputGroup label="Design Time" value={params.npi_design_time} onChange={(v) => updateParam('npi_design_time', v)} unit="hr" step={0.1} />
          <LaborComposer value={params.npi_design_labor} onChange={(v) => updateParam('npi_design_labor', v)} options={laborOpts} rates={currentLaborRates} />
          <SelectGroup label="Design HW" value={params.npi_design_hw} options={hwOpts} onChange={(v) => updateParam('npi_design_hw', v)} />
          <SelectGroup label="Design SW" value={params.npi_design_sw} options={swOpts} onChange={(v) => updateParam('npi_design_sw', v)} />

          <InputGroup label="Print Time" value={params.npi_print_time} onChange={(v) => updateParam('npi_print_time', v)} unit="hr" step={0.1} />
          <LaborComposer value={params.npi_print_labor} onChange={(v) => updateParam('npi_print_labor', v)} options={laborOpts} rates={currentLaborRates} />
          <SelectGroup label="Print HW" value={params.npi_print_hw} options={hwOpts} onChange={(v) => updateParam('npi_print_hw', v)} />

          <InputGroup label="Analysis Time" value={params.npi_analysis_time} onChange={(v) => updateParam('npi_analysis_time', v)} unit="hr" step={0.1} />
          <LaborComposer value={params.npi_analysis_labor} onChange={(v) => updateParam('npi_analysis_labor', v)} options={laborOpts} rates={currentLaborRates} />
          <SelectGroup label="Analysis HW" value={params.npi_analysis_hw} options={hwOpts} onChange={(v) => updateParam('npi_analysis_hw', v)} />
        </div>
      </Card>
    </div>
  );

  const renderMaterialTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Flame} title="Powder & Build Materials" lastUpdated={params.date_mat} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <InputGroup label="Powder Material" type="text" value={params.mat_powder_material} onChange={(v) => updateParam('mat_powder_material', v)} unit="" />
          <InputGroup label="Powder Supplier" type="text" value={params.mat_powder_maker} onChange={(v) => updateParam('mat_powder_maker', v)} unit="" />
          <InputGroup label="Powder Price" value={params.mat_powder_price} onChange={(v) => updateParam('mat_powder_price', v)} unit="$/kg" step={0.1} />
          <InputGroup label="Powder Density" value={params.mat_powder_density} onChange={(v) => updateParam('mat_powder_density', v)} unit="g/cc" step={0.01} />
          <InputGroup label="Bulk Density" value={params.mat_powder_bulk_density} onChange={(v) => updateParam('mat_powder_bulk_density', v)} unit="g/cc" step={0.01} />
          <InputGroup label="Recycle Rate" value={params.mat_powder_recycle_rate} onChange={(v) => updateParam('mat_powder_recycle_rate', v)} unit="%" />
          <InputGroup label="Mix Ratio" type="text" value={params.mat_powder_mix_ratio} onChange={(v) => updateParam('mat_powder_mix_ratio', v)} unit="" />
          <InputGroup label="Material Waste Factor" value={params.material_waste_factor} onChange={(v) => updateParam('material_waste_factor', v)} unit="x" step={0.01} />
          <InputGroup label="Build Plate Price" value={params.mat_plate_price} onChange={(v) => updateParam('mat_plate_price', v)} unit="$" />
          <InputGroup label="Build Plate Life" value={params.mat_plate_life_jobs} onChange={(v) => updateParam('mat_plate_life_jobs', v)} unit="jobs" />
          <InputGroup label="Gas Type" type="text" value={params.mat_gas_type} onChange={(v) => updateParam('mat_gas_type', v)} unit="" />
          <InputGroup label="Gas Cost / Cylinder" value={params.mat_gas_price} onChange={(v) => updateParam('mat_gas_price', v)} unit="$" />
          <InputGroup label="Cylinder Capacity" value={params.mat_gas_capacity} onChange={(v) => updateParam('mat_gas_capacity', v)} unit="m3" step={0.1} />
          <InputGroup label="Gas Consumption" value={params.mat_gas_consumption_hourly} onChange={(v) => updateParam('mat_gas_consumption_hourly', v)} unit="m3/h" step={0.1} />
          <InputGroup label="Recoater Blade" value={params.mat_blade_price} onChange={(v) => updateParam('mat_blade_price', v)} unit="$" />
          <InputGroup label="Cleaner" value={params.mat_cleaner_price} onChange={(v) => updateParam('mat_cleaner_price', v)} unit="$" />
          <InputGroup label="Wiper Cloth" value={params.mat_cloth_price} onChange={(v) => updateParam('mat_cloth_price', v)} unit="$" />
        </div>
      </Card>
    </div>
  );

  const renderLaborTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Users} title="Labor Rates" lastUpdated={params.date_labor} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <InputGroup label="Beginner" value={params.labor_rate_beginner} onChange={(v) => updateParam('labor_rate_beginner', v)} unit="$/hr" />
          <InputGroup label="Junior" value={params.labor_rate_junior} onChange={(v) => updateParam('labor_rate_junior', v)} unit="$/hr" />
          <InputGroup label="Senior" value={params.labor_rate_senior} onChange={(v) => updateParam('labor_rate_senior', v)} unit="$/hr" />
          <InputGroup label="Expert" value={params.labor_rate_expert} onChange={(v) => updateParam('labor_rate_expert', v)} unit="$/hr" />
        </div>
      </Card>
    </div>
  );

  const renderHardwareTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Cpu} title="Core Hardware" lastUpdated={params.date_hw} />
        <ResourceCalculator label="LPBF Machine" prefix="hw_lpbf" params={params} updateParam={updateParam} hasUtility />
        <div className="text-xs text-slate-500 mb-2">Peripherals rate combines all tools below.</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ResourceCalculator label="Powder Sieve" prefix="hw_sieve" params={params} updateParam={updateParam} />
          <ResourceCalculator label="Depowder Station" prefix="hw_depowder" params={params} updateParam={updateParam} />
          <ResourceCalculator label="Dust Collector" prefix="hw_dust_col" params={params} updateParam={updateParam} />
          <ResourceCalculator label="Vacuum" prefix="hw_vacuum" params={params} updateParam={updateParam} />
        </div>
      </Card>

      <Card>
        <SectionHeader icon={Hammer} title="Post-Process Hardware" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ResourceCalculator label="Furnace" prefix="hw_furnace" params={params} updateParam={updateParam} />
          <ResourceCalculator label="EDM" prefix="hw_edm" params={params} updateParam={updateParam} />
          <ResourceCalculator label="Surface Finish" prefix="hw_surf" params={params} updateParam={updateParam} />
          <ResourceCalculator label="Cutting" prefix="hw_cut" params={params} updateParam={updateParam} />
        </div>
      </Card>

      <Card>
        <SectionHeader icon={Monitor} title="Inspection Hardware" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ResourceCalculator label="Optical Microscope" prefix="hw_om" params={params} updateParam={updateParam} />
          <ResourceCalculator label="SEM" prefix="hw_sem" params={params} updateParam={updateParam} />
          <ResourceCalculator label="CMM" prefix="hw_cmm" params={params} updateParam={updateParam} />
          <ResourceCalculator label="UTM" prefix="hw_utm" params={params} updateParam={updateParam} />
        </div>
      </Card>
    </div>
  );

  const renderSoftwareTab = () => (
    <div className="space-y-4 animate-in fade-in">
      <Card>
        <SectionHeader icon={Disc} title="Software" lastUpdated={params.date_sw} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ResourceCalculator label="CAD" prefix="sw_cad" params={params} updateParam={updateParam} isSoftware />
          <ResourceCalculator label="Simulation" prefix="sw_sim" params={params} updateParam={updateParam} isSoftware />
          <ResourceCalculator label="Prep / Slicer" prefix="sw_prep" params={params} updateParam={updateParam} isSoftware />
          <ResourceCalculator label="Inspection" prefix="sw_insp" params={params} updateParam={updateParam} isSoftware />
        </div>
      </Card>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-800">
      <header className="bg-slate-900 text-white p-3 shadow-md flex justify-between items-center shrink-0 z-10">
        <div className="flex items-center gap-2">
          <Calculator className="w-6 h-6 text-blue-400" />
          <div>
              <h1 className="text-lg font-bold tracking-tight leading-none">LPBF Cost Master</h1>
              <div className="text-[10px] text-slate-400">Advanced TD-ABC Model v6.0</div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
           <input type="file" accept=".json" onChange={handleImportFile} ref={fileInputRef} className="hidden" />
           <button onClick={handleImportClick} className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded transition-colors border border-slate-700">
             <Upload className="w-3 h-3" /> Load
           </button>
           <button onClick={handleExport} className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded transition-colors border border-slate-700">
             <Download className="w-3 h-3" /> Export
           </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <nav className="w-72 bg-white border-r border-slate-200 overflow-y-auto shrink-0 flex flex-col">
          <div className="p-3 border-b border-slate-100 bg-slate-50">
             <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Scenario Manager</span>
                <button onClick={addScenario} className="text-blue-600 hover:bg-blue-100 p-1 rounded" title="Add New Scenario"><Plus className="w-4 h-4"/></button>
             </div>
             <div className="space-y-1 max-h-48 overflow-y-auto">
                 {scenarios.map(sc => (
                     <div 
                        key={sc.id} 
                        className={`group flex items-center justify-between px-2 py-1.5 rounded text-xs cursor-pointer ${activeScenarioId === sc.id ? 'bg-blue-100 text-blue-800 font-bold' : 'text-slate-600 hover:bg-slate-100'}`}
                        onClick={() => setActiveScenarioId(sc.id)}
                     >
                        <div className="flex-1 truncate pr-2">
                           {activeScenarioId === sc.id ? (
                               <input 
                                 type="text" 
                                 value={sc.name} 
                                 onChange={(e) => renameScenario(sc.id, e.target.value)}
                                 className="bg-transparent outline-none w-full border-b border-blue-300 focus:border-blue-600"
                                 onClick={(e) => e.stopPropagation()}
                               />
                           ) : sc.name}
                        </div>
                        <div className="hidden group-hover:flex items-center gap-1">
                            <button onClick={(e) => { e.stopPropagation(); duplicateScenario(sc.id); }} className="text-slate-400 hover:text-blue-500" title="Duplicate"><Copy className="w-3 h-3"/></button>
                            <button onClick={(e) => { e.stopPropagation(); deleteScenario(sc.id); }} className="text-slate-400 hover:text-red-500" title="Delete"><X className="w-3 h-3"/></button>
                        </div>
                     </div>
                 ))}
             </div>
          </div>

          <div className="p-4 space-y-1">
            <button onClick={() => setActiveTab('compare')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-2 ${activeTab === 'compare' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-slate-50 text-slate-700 border border-transparent hover:bg-slate-100'}`}><ArrowRightLeft className="w-4 h-4" /> Compare Scenarios</button>
            <div className="border-b my-2"></div>

            <button onClick={() => setActiveTab('summary')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'summary' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Activity className="w-4 h-4" /> Summary</button>
            <div className="pt-4 pb-2 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Process Details</div>
            <button onClick={() => setActiveTab('part')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'part' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><FileText className="w-4 h-4" /> Part Spec</button>
            <button onClick={() => setActiveTab('pre')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'pre' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Settings className="w-4 h-4" /> Pre-Process</button>
            <button onClick={() => setActiveTab('main')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'main' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Printer className="w-4 h-4" /> Main Process</button>
            <button onClick={() => setActiveTab('post')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'post' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Wrench className="w-4 h-4" /> Post-Process</button>
            <button onClick={() => setActiveTab('insp')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'insp' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Microscope className="w-4 h-4" /> Inspection</button>
            <button onClick={() => setActiveTab('cert')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'cert' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><CheckCircle className="w-4 h-4" /> Cert/Qual</button>
            
            <div className="pt-4 pb-2 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Resources (DB)</div>
            <button onClick={() => setActiveTab('mat')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'mat' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Flame className="w-4 h-4" /> Materials</button>
            <button onClick={() => setActiveTab('labor')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'labor' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Users className="w-4 h-4" /> Labor Rates</button>
            <button onClick={() => setActiveTab('hw')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'hw' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Cpu className="w-4 h-4" /> Hardware DB</button>
            <button onClick={() => setActiveTab('sw')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'sw' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Disc className="w-4 h-4" /> Software DB</button>
            <button onClick={() => setActiveTab('npi')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'npi' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}><Lightbulb className="w-4 h-4" /> NPI / Validation</button>
          </div>
        </nav>

        <main className="flex-1 overflow-y-auto p-4 bg-slate-50">
          {activeTab === 'summary' && renderSummary()}
          {activeTab === 'compare' && renderComparison()}
          {activeTab === 'part' && renderPartTab()}
          {activeTab === 'pre' && renderPreTab()}
          {activeTab === 'main' && renderMainTab()}
          {activeTab === 'post' && renderPostTab()}
          {activeTab === 'insp' && renderInspTab()}
          {activeTab === 'cert' && renderCertTab()}
          {activeTab === 'npi' && renderNpiTab()}
          {activeTab === 'mat' && renderMaterialTab()}
          {activeTab === 'labor' && renderLaborTab()}
          {activeTab === 'hw' && renderHardwareTab()}
          {activeTab === 'sw' && renderSoftwareTab()}
        </main>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<LPBFCostDashboard />);
