export type Email = {
  id: string;
  sender: string;
  subject: string;
  body: string;
  timestamp: string;
};

export type ExtractedData = {
  originalETA: string;
  newETA: string;
  delayReason: string;
  impactedShipmentId: string;
  materialType: string;
  volume: string;
  priority: 'High' | 'Medium' | 'Low';
};

export type RouteOption = {
  routeId: string;
  method: 'Diverted Rail' | 'Spot Market Purchase' | 'Heavy Haul Truck' | 'Inventory Drawdown';
  costImpact: number;
  timeRecovered: string;
  confidenceScore: number;
  reasoning: string;
};

export type Ticket = {
  id: string;
  email: Email;
  extractedData: ExtractedData;
  routeOptions: RouteOption[];
  status: 'pending' | 'resolved';
  authorizedRouteId?: string; // tracks which route was chosen
};

export const mockTickets: Ticket[] = [
  {
    id: "TKT-2041",
    email: {
      id: "EML-803",
      sender: "johan.nilsson@nordic-forestry.se",
      subject: "LOGISTICS ALERT: Mechanical failure on Railcar SE-492 (Spruce Logs)",
      timestamp: "2026-06-02T10:14:00Z",
      body: `Hi Triage Team,

We have a critical issue with our shipment SE-492 containing 400m³ of premium Spruce Logs headed for the Örebro Sawmill. 

The freight locomotive experienced a severe mechanical failure just outside Sundsvall. Nordic Rail reports that repairs will take at least 72 hours, pushing our estimated delivery from June 3rd at 14:00 to June 6th at 14:00. 

This Spruce batch is slated for the kiln drying sequence scheduled for early June 4th. If we don't get the logs to Örebro by June 4th at 08:00, the kiln runs empty, costing us roughly €12,000 per day in idle time.

Please let us know how we should proceed.

Best regards,
Johan Nilsson
Logistics Coordinator | Nordic Forestry AB`
    },
    extractedData: {
      originalETA: "2026-06-03T14:00:00Z",
      newETA: "2026-06-06T14:00:00Z",
      delayReason: "Rail Locomotive Mechanical Failure",
      impactedShipmentId: "SE-492",
      materialType: "Spruce Logs",
      volume: "400m³",
      priority: "High"
    },
    routeOptions: [
      {
        routeId: "ROT-2041-A",
        method: "Diverted Rail",
        costImpact: 1500,
        timeRecovered: "48 Hours (Arrives June 4, 14:00)",
        confidenceScore: 92,
        reasoning: "Reroute cargo onto Swedish Rail Line 14-B passing through Hudiksvall. This bypasses the blocked locomotive but is subject to a minor switching delay."
      },
      {
        routeId: "ROT-2041-B",
        method: "Heavy Haul Truck",
        costImpact: 8500,
        timeRecovered: "60 Hours (Arrives June 4, 02:00)",
        confidenceScore: 95,
        reasoning: "Dispatch a fleet of 4 heavy timber trucks from the Sundsvall hub to offload and transport the logs directly. Bypasses rail entirely and arrives in time for the kiln drying run."
      },
      {
        routeId: "ROT-2041-C",
        method: "Inventory Drawdown",
        costImpact: 0,
        timeRecovered: "Immediate (Arrives June 3, 08:00)",
        confidenceScore: 89,
        reasoning: "Authorize a draw of 400m³ Spruce Logs from Örebro's emergency safety stock pile B. The delayed rail shipment (SE-492) will replenish this safety stock upon arrival on June 6."
      }
    ],
    status: "pending"
  },
  {
    id: "TKT-3022",
    email: {
      id: "EML-911",
      sender: "d.kovac@carpathian-timber.ro",
      subject: "Urgent: Pine Pulpwood supply disruption - Mill Route A",
      timestamp: "2026-06-02T11:45:00Z",
      body: `Hello Logistics,

This is Danut from Carpathian Timber. We have been informed of an unscheduled environmental inspection shut down on the primary crossing bridge for our Pine Pulpwood shipment (PIN-883).

We have 250 tons of Pine Pulpwood stalled at the Sighetu border. The customs officers are estimating a delay of 48 hours for clearance. The original ETA was June 4th at 09:00, and the revised ETA is now June 6th at 09:00.

This raw pulpwood is required for chemical digestion at the main paper mill. Let us know if we should reroute or use alternative methods.

Regards,
Danut Kovac
Carpathian Timber Logistics`
    },
    extractedData: {
      originalETA: "2026-06-04T09:00:00Z",
      newETA: "2026-06-06T09:00:00Z",
      delayReason: "Customs Border Inspection Shutdown",
      impactedShipmentId: "PIN-883",
      materialType: "Pine Pulpwood",
      volume: "250 tons",
      priority: "Medium"
    },
    routeOptions: [
      {
        routeId: "ROT-3022-A",
        method: "Spot Market Purchase",
        costImpact: 4200,
        timeRecovered: "40 Hours (Arrives June 4, 17:00)",
        confidenceScore: 87,
        reasoning: "Procure 250 tons of local Pine Pulpwood from a certified supplier in nearby Baia Mare. Slightly higher spot price, but delivery takes only 6 hours."
      },
      {
        routeId: "ROT-3022-B",
        method: "Heavy Haul Truck",
        costImpact: 3100,
        timeRecovered: "32 Hours (Arrives June 5, 01:00)",
        confidenceScore: 91,
        reasoning: "Redirect the transport vehicles to use the secondary Halmeu border crossing. Adds 180 km of mountain road haulage but bypasses the Sighetu bridge checkpoint entirely."
      },
      {
        routeId: "ROT-3022-C",
        method: "Inventory Drawdown",
        costImpact: 1200,
        timeRecovered: "Immediate",
        confidenceScore: 78,
        reasoning: "Draw down 250 tons of pine from Mill C's buffer pool. Requires an internal transfer fee and leaves Mill C at minimal operating capacity for 48 hours."
      }
    ],
    status: "pending"
  },
  {
    id: "TKT-4105",
    email: {
      id: "EML-102",
      sender: "logistics@oregon-pine-corp.com",
      subject: "DISPATCH DELAY: Wildfire bypass route required for Douglas Fir Logs (DF-71)",
      timestamp: "2026-06-02T12:05:00Z",
      body: `Attention Supply Chain Team,

Due to the active Lookout Fire expanding near Highway 126 in Oregon, state troopers have closed the pass. Our convoy of Douglas Fir Timbers (Shipment DF-71, 320m³) cannot proceed along the primary route.

The trucks are currently staged at Eugene. The highway closure is expected to last 5 days. 
Original ETA: June 3rd at 18:00.
Revised ETA via delayed highway reopen: June 8th at 18:00.

The veneer plant needs this Douglas Fir batch to maintain the peeling schedule on June 5th. 

Please authorize an alternative route.

Thanks,
Marcus Vance
Dispatch Manager | Oregon Pine Corp`
    },
    extractedData: {
      originalETA: "2026-06-03T18:00:00Z",
      newETA: "2026-06-08T18:00:00Z",
      delayReason: "Wildfire Forest Highway Closure",
      impactedShipmentId: "DF-71",
      materialType: "Douglas Fir Timbers",
      volume: "320m³",
      priority: "High"
    },
    routeOptions: [
      {
        routeId: "ROT-4105-A",
        method: "Heavy Haul Truck",
        costImpact: 5400,
        timeRecovered: "96 Hours (Arrives June 4, 18:00)",
        confidenceScore: 96,
        reasoning: "Reroute the convoy south through Roseburg via I-5 and OR-138. Adds 220 miles to the haul route but bypasses all fire boundaries completely."
      },
      {
        routeId: "ROT-4105-B",
        method: "Diverted Rail",
        costImpact: 2900,
        timeRecovered: "72 Hours (Arrives June 5, 18:00)",
        confidenceScore: 82,
        reasoning: "Transfer the logs at Eugene Rail Terminal onto Union Pacific line heading north. Arrives in time for the late shift peeling schedule on June 5."
      },
      {
        routeId: "ROT-4105-C",
        method: "Spot Market Purchase",
        costImpact: 11500,
        timeRecovered: "24 Hours (Arrives June 4, 18:00)",
        confidenceScore: 90,
        reasoning: "Source 320m³ of Douglas Fir from a local woodyard near Salem. High premium cost due to tight regional supply during wildfire season, but ensures rapid arrival."
      }
    ],
    status: "pending"
  }
];
