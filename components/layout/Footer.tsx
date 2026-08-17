import React from 'react';
import Link from 'next/link';
import { Activity, Shield, Phone, Mail, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-sm">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand & Municipal Scope */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-base tracking-tight">
                Nagpur Smart <span className="text-sky-400">Civic-Pulse</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-driven urban grievance classification and transparent municipal workflow engine for Nagpur Municipal Corporation (NMC), NMRDA, and Wanadongri Nagar Parishad.
            </p>
            <div className="pt-2 text-xs text-slate-400 font-mono">
              Tagline: &ldquo;Your Report. AI&rsquo;s Insight. A Better Nagpur.&rdquo;
            </div>
          </div>

          {/* Column 2: Quick Services */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Civic Services</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/report" className="hover:text-sky-400 transition flex items-center gap-1.5">
                  <span>→</span> Report Road & Potholes
                </Link>
              </li>
              <li>
                <Link href="/report" className="hover:text-sky-400 transition flex items-center gap-1.5">
                  <span>→</span> Report Drainage & Sewage
                </Link>
              </li>
              <li>
                <Link href="/report" className="hover:text-sky-400 transition flex items-center gap-1.5">
                  <span>→</span> Report Streetlight Blackouts
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-sky-400 transition flex items-center gap-1.5">
                  <span>→</span> Real-Time Grievance Tracker
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-sky-400 transition flex items-center gap-1.5">
                  <span>→</span> Interactive Live Civic Heatmap
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Urban Zones */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Key Coverage Zones</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Wanadongri & Hingna MIDC Corridor</li>
              <li>• Medical Square & GMC Trauma Zone</li>
              <li>• Sitabuldi Metro & Variety Square</li>
              <li>• Dharampeth & West High Court Road</li>
              <li>• Gayatri Nagar & IT Park VNIT Area</li>
              <li>• Sadar, Gandhibagh & Mahal Old City</li>
              <li>• Manewada & South Nagpur Ring Road</li>
            </ul>
          </div>

          {/* Column 4: Emergency Contacts */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Municipal Helplines</h4>
            <div className="text-xs space-y-2 text-slate-400">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <span>NMC 24x7 Control Room: <strong>0712-2567000</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Toll-Free Grievance: <strong>1800 233 3764</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>contact@nagpurpulse.gov.in</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Mahanagar Palika Bhavan, Civil Lines, Nagpur 440001</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div>
            © {new Date().getFullYear()} Nagpur Smart Civic-Pulse. Integrated with Local LM Studio AI.
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Engineered for</span>
            <span className="font-semibold text-slate-200">Nagpur & Wanadongri Smart Cities</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
