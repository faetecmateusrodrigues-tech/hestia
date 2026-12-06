import {
  CalendarPlus,
  CheckCircle2,
  LogOut,
  Megaphone,
  PackagePlus,
  UserCheck,
} from 'lucide-react';
import { type ComponentType, useEffect, useRef, useState } from 'react';

import { Card } from '@/components/ui/primitives';

import { Aborted, type MakePilot, type Pilot } from './engine';
import { showcaseLabels as L } from './labels';
import {
  MockApp,
  MockButton,
  MockDialog,
  MockError,
  MockField,
  MockInput,
  MockMenu,
  MockPage,
  MockPanel,
  MockSelect,
  MockTable,
  Pill,
  RowMenuButton,
} from './mock-ui';

export interface SceneProps {
  makePilot: MakePilot;
  onDone: () => void;
}

/** Runs a script against a pilot and moves on when it finishes (or stops when unmounted). */
function useScript(
  { makePilot, onDone }: SceneProps,
  script: (pilot: Pilot) => Promise<void>,
  pauseAtEnd = 2200,
) {
  const latest = useRef({ onDone, script });
  latest.current = { onDone, script };

  useEffect(() => {
    const controller = new AbortController();
    const pilot = makePilot(controller.signal);
    latest.current
      .script(pilot)
      .then(async () => {
        pilot.hideCursor();
        await pilot.wait(pauseAtEnd);
        latest.current.onDone();
      })
      .catch((error: unknown) => {
        if (!(error instanceof Aborted)) {
          console.error(error);
        }
      });
    return () => controller.abort();
  }, [makePilot, pauseAtEnd]);
}

// ---------------------------------------------------------------------------
// 1. Encomendas: portaria recebe, morador acompanha, portaria registra retirada
// ---------------------------------------------------------------------------

interface PackageRow {
  key: string;
  name: string;
  unit: string;
  at: string;
  status: 'WAITING' | 'PICKED_UP';
  flash?: boolean;
}

const unitOptions = [
  { id: 'A101', label: 'Bloco A · 101' },
  { id: 'B101', label: 'Bloco B · 101' },
  { id: 'B102', label: 'Bloco B · 102' },
];

function PackageStatus({ status }: { status: PackageRow['status'] }) {
  return status === 'WAITING' ? (
    <Pill tone="amber">{L.packages.waiting}</Pill>
  ) : (
    <Pill tone="green">{L.packages.pickedUp}</Pill>
  );
}

function PackagesScene(props: SceneProps) {
  const [role, setRole] = useState<'porter' | 'resident'>('porter');
  const [page, setPage] = useState('Painel');
  const [dialog, setDialog] = useState<'new' | 'confirm' | null>(null);
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('');
  const [field, setField] = useState<string | null>(null);
  const [selectOpen, setSelectOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rows, setRows] = useState<PackageRow[]>([
    {
      key: 'sedex',
      name: 'Envelope Sedex',
      unit: 'Bloco B · 101',
      at: '04/12/2026',
      status: 'WAITING',
    },
  ]);

  useScript(props, async (p) => {
    await p.wait(700);
    await p.click(`nav-${L.packages.nav}`);
    setPage(L.packages.nav);
    await p.wait(800);

    await p.click('btn-open');
    setDialog('new');
    await p.wait(600);
    await p.click('f-description');
    setField('description');
    await p.type(L.packages.description, setDescription);
    await p.wait(300);
    await p.click('f-unit');
    setField('unit');
    setSelectOpen(true);
    await p.wait(450);
    await p.click('opt-A101');
    setUnit('A101');
    setSelectOpen(false);
    setField(null);
    await p.wait(500);
    await p.click('btn-submit');
    setDialog(null);
    setRows((current) => [
      {
        key: 'loggi',
        name: L.packages.description,
        unit: L.packages.unit,
        at: '05/12/2026',
        status: 'WAITING',
        flash: true,
      },
      ...current.map((row) => ({ ...row, flash: false })),
    ]);
    await p.wait(1600);

    // Morador entra, abre Encomendas e vê a da sua unidade aguardando retirada.
    p.hideCursor();
    setRole('resident');
    setPage('Painel');
    await p.wait(1000);
    await p.click(`nav-${L.packages.nav}`);
    setPage(L.packages.nav);
    await p.wait(800);
    await p.move('row-0', { ax: 0.35, ms: 900 });
    await p.wait(2200);

    // Portaria registra a retirada.
    setRole('porter');
    setPage(L.packages.nav);
    await p.wait(900);
    await p.click('row-0-menu');
    setMenuOpen(true);
    await p.wait(500);
    await p.click('menu-pickup');
    setMenuOpen(false);
    setDialog('confirm');
    await p.wait(700);
    await p.click('btn-confirm');
    setDialog(null);
    setRows((current) =>
      current.map((row, index) =>
        index === 0 ? { ...row, status: 'PICKED_UP', flash: true } : row,
      ),
    );
    await p.wait(1200);
  });

  const resident = role === 'resident';
  // Residents only see packages that arrived for their own unit.
  const visibleRows = resident ? rows.filter((row) => row.unit === L.packages.unit) : rows;

  const dialogNode =
    dialog === 'new' ? (
      <MockDialog
        title={L.packages.dialog}
        description="O horário de recebimento é gravado automaticamente. O morador verá a encomenda aguardando retirada."
        footer={
          <>
            <MockButton variant="outline">Cancelar</MockButton>
            <MockButton tid="btn-submit">
              <PackagePlus className="size-3" /> {L.packages.submit}
            </MockButton>
          </>
        }
      >
        <MockField label={L.packages.descriptionField}>
          <MockInput
            tid="f-description"
            value={description}
            placeholder="Envelope dos Correios"
            focused={field === 'description'}
          />
        </MockField>
        <MockField label={L.packages.unitField}>
          <MockSelect
            tid="f-unit"
            value={unitOptions.find((option) => option.id === unit)?.label}
            placeholder="Selecione…"
            open={selectOpen}
            options={unitOptions}
          />
        </MockField>
      </MockDialog>
    ) : dialog === 'confirm' ? (
      <MockDialog
        title={L.packages.confirmTitle}
        description={`${L.packages.description} será marcada como retirada agora.`}
        footer={
          <>
            <MockButton variant="outline">Cancelar</MockButton>
            <MockButton tid="btn-confirm">{L.packages.confirm}</MockButton>
          </>
        }
      />
    ) : null;

  return (
    <MockApp role={role} page={page} overlay={dialogNode}>
      {page === 'Painel' ? (
        resident ? (
          <MockPage title="Olá, Ana." description="O condomínio em um só olhar.">
            <div className="grid grid-cols-2 gap-3">
              <MockPanel title="Próximas reservas" link="Ver todas">
                <div className="space-y-1.5">
                  <div className="h-2 w-4/5 rounded-full bg-paper-deep" />
                  <div className="h-2 w-3/5 rounded-full bg-paper-deep" />
                </div>
              </MockPanel>
              <MockPanel title="Avisos recentes" link="Ver murais">
                <div className="space-y-1.5">
                  <div className="h-2 w-2/3 rounded-full bg-paper-deep" />
                  <div className="h-2 w-4/5 rounded-full bg-paper-deep" />
                </div>
              </MockPanel>
            </div>
          </MockPage>
        ) : (
          <MockPage title="Olá, Roberto." description="O condomínio em um só olhar.">
            <div className="grid grid-cols-2 gap-3">
              <MockPanel title="Encomendas aguardando" link="Ver encomendas">
                <div className="space-y-1.5">
                  <div className="h-2 w-3/4 rounded-full bg-paper-deep" />
                  <div className="h-2 w-1/2 rounded-full bg-paper-deep" />
                </div>
              </MockPanel>
              <MockPanel title="Visitantes agora" link="Ver visitantes">
                <div className="h-2 w-2/3 rounded-full bg-paper-deep" />
              </MockPanel>
            </div>
          </MockPage>
        )
      ) : (
        <MockPage
          title="Encomendas"
          description={
            resident
              ? 'Encomendas recebidas na portaria para as suas unidades.'
              : 'Recebimento e retirada de encomendas na portaria.'
          }
          action={
            resident ? null : (
              <MockButton tid="btn-open">
                <PackagePlus className="size-3" /> {L.packages.open}
              </MockButton>
            )
          }
        >
          <MockTable
            columns={resident ? '1.7fr 1.1fr 0.9fr 1.3fr' : '1.7fr 1.1fr 0.9fr 1.3fr 28px'}
            head={
              resident
                ? ['Encomenda', 'Unidade', 'Recebida', 'Situação']
                : ['Encomenda', 'Unidade', 'Recebida', 'Situação', '']
            }
            rows={visibleRows.map((row, index) => ({
              key: row.key,
              flash: row.flash,
              cells: [
                <span key="n" className="font-medium">
                  {row.name}
                </span>,
                row.unit,
                row.at,
                <PackageStatus key="s" status={row.status} />,
                ...(resident
                  ? []
                  : [
                      index === 0 ? (
                        <RowMenuButton key="m" tid="row-0-menu">
                          {menuOpen ? (
                            <MockMenu
                              items={[
                                {
                                  tid: 'menu-pickup',
                                  label: L.packages.pickUpAction,
                                  icon: CheckCircle2,
                                },
                              ]}
                            />
                          ) : null}
                        </RowMenuButton>
                      ) : (
                        ''
                      ),
                    ]),
              ],
            }))}
          />
        </MockPage>
      )}
    </MockApp>
  );
}

// ---------------------------------------------------------------------------
// 2. Reservas: morador reserva o salão e o sistema recusa conflito
// ---------------------------------------------------------------------------

interface ReservationRow {
  key: string;
  date: string;
  weekday: string;
  space: string;
  time: string;
  unit: string;
  who: string;
  flash?: boolean;
}

const spaceOptions = [
  { id: 'churras', label: 'Churrasqueira · até 20 pessoas' },
  { id: 'salao', label: `${L.reservations.space} · até 60 pessoas` },
  { id: 'quadra', label: 'Quadra de tênis · até 4 pessoas' },
];

function ReservationsScene(props: SceneProps) {
  const [page, setPage] = useState('Painel');
  const [dialog, setDialog] = useState(false);
  const [field, setField] = useState<string | null>(null);
  const [space, setSpace] = useState('');
  const [selectOpen, setSelectOpen] = useState(false);
  const [date, setDate] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');
  const [rows, setRows] = useState<ReservationRow[]>([
    {
      key: 'churras',
      date: '06/12/2026',
      weekday: 'Domingo',
      space: 'Churrasqueira',
      time: '12:00–15:00',
      unit: 'Bloco B · 101',
      who: 'Mariana Alves',
    },
  ]);

  const reset = () => {
    setSpace('');
    setDate('');
    setStart('');
    setEnd('');
    setError('');
  };

  useScript(
    props,
    async (p) => {
      await p.wait(700);
      await p.click(`nav-${L.reservations.nav}`);
      setPage(L.reservations.nav);
      await p.wait(800);

      await p.click('btn-open');
      setDialog(true);
      await p.wait(600);
      await p.click('f-space');
      setSelectOpen(true);
      await p.wait(450);
      await p.click('opt-salao');
      setSpace('salao');
      setSelectOpen(false);
      await p.wait(400);
      await p.click('f-date');
      setField('date');
      await p.type('12/12/2026', setDate, 55);
      await p.click('f-start');
      setField('start');
      await p.type(L.reservations.start, setStart, 70);
      await p.click('f-end');
      setField('end');
      await p.type(L.reservations.end, setEnd, 70);
      setField(null);
      await p.wait(400);
      await p.click('btn-submit');
      setDialog(false);
      setRows((current) => [
        {
          key: 'salao',
          date: '12/12/2026',
          weekday: 'Sábado',
          space: L.reservations.space,
          time: '18:00–22:00',
          unit: 'Bloco A · 101',
          who: 'Ana Beatriz Lima',
          flash: true,
        },
        ...current.map((row) => ({ ...row, flash: false })),
      ]);
      reset();
      await p.wait(1800);

      // Segunda tentativa no mesmo horário: o sistema recusa.
      await p.click('btn-open');
      setDialog(true);
      await p.wait(600);
      await p.click('f-space');
      setSelectOpen(true);
      await p.wait(400);
      await p.click('opt-salao');
      setSpace('salao');
      setSelectOpen(false);
      setDate('12/12/2026');
      setStart('20:00');
      setEnd('23:00');
      await p.wait(600);
      await p.click('btn-submit');
      setError(L.reservations.conflict);
      await p.wait(2000);
    },
    2000,
  );

  const dialogNode = dialog ? (
    <MockDialog
      title={L.reservations.dialog}
      description="O horário fica bloqueado assim que a reserva é confirmada. Escolha com atenção."
      footer={
        <>
          <MockButton variant="outline">Cancelar</MockButton>
          <MockButton tid="btn-submit">
            <CalendarPlus className="size-3" /> {L.reservations.submit}
          </MockButton>
        </>
      }
    >
      <MockField label={L.reservations.spaceField}>
        <MockSelect
          tid="f-space"
          value={spaceOptions.find((option) => option.id === space)?.label}
          placeholder="Selecione…"
          open={selectOpen}
          options={spaceOptions}
        />
      </MockField>
      <div className="grid grid-cols-3 gap-2">
        <MockField label={L.reservations.dateField}>
          <MockInput
            tid="f-date"
            value={date}
            placeholder="dd/mm/aaaa"
            focused={field === 'date'}
          />
        </MockField>
        <MockField label={L.reservations.startField}>
          <MockInput tid="f-start" value={start} placeholder="--:--" focused={field === 'start'} />
        </MockField>
        <MockField label={L.reservations.endField}>
          <MockInput tid="f-end" value={end} placeholder="--:--" focused={field === 'end'} />
        </MockField>
      </div>
      {error ? <MockError>{error}</MockError> : null}
    </MockDialog>
  ) : null;

  return (
    <MockApp role="resident" page={page} overlay={dialogNode}>
      {page === 'Painel' ? (
        <MockPage title="Olá, Ana." description="O condomínio em um só olhar.">
          <div className="grid grid-cols-2 gap-3">
            <MockPanel title="Próximas reservas" link="Ver todas">
              {rows.map((row) => (
                <div key={row.key} className="flex items-center justify-between">
                  <p className="text-[10.5px] font-medium">{row.space}</p>
                  <p className="text-[9px] text-muted">{row.time}</p>
                </div>
              ))}
            </MockPanel>
            <MockPanel title="Avisos recentes" link="Ver murais">
              <div className="space-y-1.5">
                <div className="h-2 w-4/5 rounded-full bg-paper-deep" />
                <div className="h-2 w-2/3 rounded-full bg-paper-deep" />
              </div>
            </MockPanel>
          </div>
        </MockPage>
      ) : (
        <MockPage
          title="Reservas"
          description="Espaços compartilhados, horários e responsáveis."
          action={
            <MockButton tid="btn-open">
              <CalendarPlus className="size-3" /> {L.reservations.open}
            </MockButton>
          }
        >
          <MockTable
            columns="1.1fr 1.3fr 1.5fr 1fr"
            head={['Data', 'Espaço', 'Unidade / morador', 'Situação']}
            rows={rows.map((row) => ({
              key: row.key,
              flash: row.flash,
              cells: [
                <span key="d">
                  <span className="block font-medium">{row.date}</span>
                  <span className="block text-[9px] text-muted">{row.weekday}</span>
                </span>,
                <span key="s">
                  <span className="block font-medium">{row.space}</span>
                  <span className="block text-[9px] text-muted">{row.time}</span>
                </span>,
                <span key="u">
                  <span className="block font-medium">{row.unit}</span>
                  <span className="block text-[9px] text-muted">{row.who}</span>
                </span>,
                <Pill key="p" tone="green">
                  {L.reservations.confirmed}
                </Pill>,
              ],
            }))}
          />
        </MockPage>
      )}
    </MockApp>
  );
}

// ---------------------------------------------------------------------------
// 3. Visitantes: portaria registra entrada e saída
// ---------------------------------------------------------------------------

interface VisitorRow {
  key: string;
  name: string;
  kind: string;
  unit: string;
  entry: string;
  exit: string;
  status: 'IN_PROGRESS' | 'CLOSED';
  flash?: boolean;
}

function VisitorsScene(props: SceneProps) {
  const [page, setPage] = useState('Painel');
  const [dialog, setDialog] = useState<'new' | 'exit' | null>(null);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [field, setField] = useState<string | null>(null);
  const [selectOpen, setSelectOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rows, setRows] = useState<VisitorRow[]>([
    {
      key: 'prev',
      name: 'Marcos Tavares',
      kind: 'Prestador de serviço',
      unit: 'Bloco A · 102',
      entry: '05/12 14:10',
      exit: '05/12 15:32',
      status: 'CLOSED',
    },
  ]);

  useScript(props, async (p) => {
    await p.wait(700);
    await p.click(`nav-${L.visitors.nav}`);
    setPage(L.visitors.nav);
    await p.wait(800);

    await p.click('btn-open');
    setDialog('new');
    await p.wait(600);
    await p.click('f-name');
    setField('name');
    await p.type(L.visitors.name, setName, 48);
    await p.wait(300);
    await p.click('f-unit');
    setField('unit');
    setSelectOpen(true);
    await p.wait(450);
    await p.click('opt-B102');
    setUnit('B102');
    setSelectOpen(false);
    setField(null);
    await p.wait(500);
    await p.click('btn-submit');
    setDialog(null);
    setRows((current) => [
      {
        key: 'claudia',
        name: L.visitors.name,
        kind: 'Visitante',
        unit: L.visitors.unit,
        entry: '05/12 17:48',
        exit: '—',
        status: 'IN_PROGRESS',
        flash: true,
      },
      ...current.map((row) => ({ ...row, flash: false })),
    ]);
    await p.wait(2200);

    await p.click('row-0-menu');
    setMenuOpen(true);
    await p.wait(500);
    await p.click('menu-exit');
    setMenuOpen(false);
    setDialog('exit');
    await p.wait(700);
    await p.click('btn-confirm');
    setDialog(null);
    setRows((current) =>
      current.map((row, index) =>
        index === 0 ? { ...row, status: 'CLOSED', exit: '05/12 18:41', flash: true } : row,
      ),
    );
    await p.wait(1200);
  });

  const dialogNode =
    dialog === 'new' ? (
      <MockDialog
        title={L.visitors.dialog}
        description="Registre quem está entrando. O horário de entrada é gravado automaticamente."
        footer={
          <>
            <MockButton variant="outline">Cancelar</MockButton>
            <MockButton tid="btn-submit">
              <UserCheck className="size-3" /> {L.visitors.submit}
            </MockButton>
          </>
        }
      >
        <MockField label={L.visitors.nameField}>
          <MockInput
            tid="f-name"
            value={name}
            placeholder="Nome completo do visitante"
            focused={field === 'name'}
          />
        </MockField>
        <MockField label="Tipo">
          <MockSelect tid="f-kind" value="Visitante" options={[]} />
        </MockField>
        <MockField label={L.visitors.unitField}>
          <MockSelect
            tid="f-unit"
            value={unitOptions.find((option) => option.id === unit)?.label}
            placeholder="Não informada"
            open={selectOpen}
            options={unitOptions}
          />
        </MockField>
      </MockDialog>
    ) : dialog === 'exit' ? (
      <MockDialog
        title={L.visitors.exitTitle}
        description={`${L.visitors.name} será marcado como fora do condomínio agora.`}
        footer={
          <>
            <MockButton variant="outline">Cancelar</MockButton>
            <MockButton tid="btn-confirm">
              <LogOut className="size-3" /> {L.visitors.exitAction}
            </MockButton>
          </>
        }
      />
    ) : null;

  return (
    <MockApp role="porter" page={page} overlay={dialogNode}>
      {page === 'Painel' ? (
        <MockPage title="Olá, Roberto." description="O condomínio em um só olhar.">
          <div className="grid grid-cols-2 gap-3">
            <MockPanel title="Visitantes agora" link="Ver visitantes">
              <div className="h-2 w-3/4 rounded-full bg-paper-deep" />
            </MockPanel>
            <MockPanel title="Encomendas aguardando" link="Ver encomendas">
              <div className="h-2 w-2/3 rounded-full bg-paper-deep" />
            </MockPanel>
          </div>
        </MockPage>
      ) : (
        <MockPage
          title="Visitantes"
          description="Entradas e saídas registradas pela portaria."
          action={
            <MockButton tid="btn-open">
              <UserCheck className="size-3" /> {L.visitors.open}
            </MockButton>
          }
        >
          <MockTable
            columns="1.5fr 1.1fr 1fr 1fr 1.2fr 28px"
            head={['Visitante', 'Unidade', 'Entrada', 'Saída', 'Situação', '']}
            rows={rows.map((row, index) => ({
              key: row.key,
              flash: row.flash,
              cells: [
                <span key="n">
                  <span className="block font-medium">{row.name}</span>
                  <span className="block text-[9px] text-muted">{row.kind}</span>
                </span>,
                row.unit,
                row.entry,
                row.exit,
                row.status === 'IN_PROGRESS' ? (
                  <Pill key="s" tone="blue">
                    {L.visitors.inside}
                  </Pill>
                ) : (
                  <Pill key="s" tone="neutral">
                    {L.visitors.closed}
                  </Pill>
                ),
                index === 0 && row.status === 'IN_PROGRESS' ? (
                  <RowMenuButton key="m" tid="row-0-menu">
                    {menuOpen ? (
                      <MockMenu
                        items={[{ tid: 'menu-exit', label: L.visitors.exitAction, icon: LogOut }]}
                      />
                    ) : null}
                  </RowMenuButton>
                ) : (
                  ''
                ),
              ],
            }))}
          />
        </MockPage>
      )}
    </MockApp>
  );
}

// ---------------------------------------------------------------------------
// 4. Avisos: administração publica, morador lê no painel
// ---------------------------------------------------------------------------

function NoticesScene(props: SceneProps) {
  const [role, setRole] = useState<'admin' | 'resident'>('admin');
  const [page, setPage] = useState('Painel');
  const [dialog, setDialog] = useState(false);
  const [field, setField] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [selectOpen, setSelectOpen] = useState(false);
  const [published, setPublished] = useState(false);

  useScript(
    props,
    async (p) => {
      await p.wait(700);
      await p.click(`nav-${L.notices.nav}`);
      setPage(L.notices.nav);
      await p.wait(800);

      await p.click('btn-open');
      setDialog(true);
      await p.wait(600);
      await p.click('f-title');
      setField('title');
      await p.type(L.notices.title, setTitle, 45);
      await p.click('f-category');
      setField('category');
      await p.type(L.notices.category, setCategory, 55);
      await p.click('f-status');
      setField(null);
      setSelectOpen(true);
      await p.wait(450);
      await p.click('opt-PUBLISHED');
      setStatus('PUBLISHED');
      setSelectOpen(false);
      await p.wait(300);
      await p.click('f-body');
      setField('body');
      await p.type(L.notices.body, setBody, 22);
      setField(null);
      await p.wait(400);
      await p.click('btn-submit');
      setDialog(false);
      setPublished(true);
      await p.wait(1800);

      p.hideCursor();
      setRole('resident');
      setPage('Painel');
      await p.wait(1200);
      await p.move('panel-notices', { ay: 0.4, ms: 900 });
      await p.wait(1800);
    },
    2000,
  );

  const statusLabel = status === 'PUBLISHED' ? L.notices.status : 'Rascunho';

  const dialogNode = dialog ? (
    <MockDialog
      title={L.notices.dialog}
      description="Escreva o comunicado e escolha se ele já aparece para os moradores."
      footer={
        <>
          <MockButton variant="outline">Cancelar</MockButton>
          <MockButton tid="btn-submit">
            <Megaphone className="size-3" /> {L.notices.submit}
          </MockButton>
        </>
      }
    >
      <MockField label={L.notices.titleField}>
        <MockInput
          tid="f-title"
          value={title}
          placeholder="Assembleia geral ordinária"
          focused={field === 'title'}
        />
      </MockField>
      <div className="grid grid-cols-2 gap-2">
        <MockField label={L.notices.categoryField}>
          <MockInput
            tid="f-category"
            value={category}
            placeholder="Informativo"
            focused={field === 'category'}
          />
        </MockField>
        <MockField label={L.notices.statusField}>
          <MockSelect
            tid="f-status"
            value={statusLabel}
            open={selectOpen}
            options={[
              { id: 'DRAFT', label: 'Rascunho' },
              { id: 'PUBLISHED', label: L.notices.status },
            ]}
          />
        </MockField>
      </div>
      <MockField label={L.notices.bodyField}>
        <MockInput
          tid="f-body"
          tall
          value={body}
          placeholder="Escreva o comunicado com clareza…"
          focused={field === 'body'}
        />
      </MockField>
    </MockDialog>
  ) : null;

  const noticeCard = (
    <Card className={`p-3 ${published ? 'anim-flash' : ''}`}>
      <div className="flex items-center gap-1.5">
        <span className="rounded-full border border-line bg-paper-deep px-2 py-px text-[9px] text-ink-soft">
          {L.notices.category}
        </span>
        <Pill tone="green">{L.notices.status}</Pill>
      </div>
      <p className="mt-1.5 font-serif text-sm font-semibold">{L.notices.title}</p>
      <p className="mt-0.5 text-[9px] text-muted">Administração Héstia · publicado agora</p>
      <p className="mt-1.5 text-[10px] leading-snug text-ink-soft">{L.notices.body}</p>
    </Card>
  );

  return (
    <MockApp role={role} page={page} overlay={dialogNode}>
      {page === 'Painel' ? (
        <MockPage title="Olá, Ana." description="O condomínio em um só olhar.">
          <div className="grid grid-cols-2 gap-3">
            <MockPanel title="Próximas reservas" link="Ver todas">
              <div className="space-y-1.5">
                <div className="h-2 w-4/5 rounded-full bg-paper-deep" />
                <div className="h-2 w-3/5 rounded-full bg-paper-deep" />
              </div>
            </MockPanel>
            <MockPanel title="Avisos recentes" link="Ver murais" tid="panel-notices">
              {published ? (
                <div className="anim-flash rounded-md">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10.5px] font-medium">{L.notices.title}</p>
                    <span className="rounded-full border border-line bg-paper-deep px-2 py-px text-[8.5px] text-ink-soft">
                      {L.notices.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[9px] leading-snug text-muted">{L.notices.body}</p>
                </div>
              ) : null}
            </MockPanel>
          </div>
        </MockPage>
      ) : (
        <MockPage
          title="Avisos"
          description="Comunicados do condomínio: rascunhos e publicações."
          action={
            <MockButton tid="btn-open">
              <Megaphone className="size-3" /> {L.notices.open}
            </MockButton>
          }
        >
          {published ? (
            noticeCard
          ) : (
            <Card className="flex flex-col items-center gap-1 p-6 text-center">
              <p className="font-serif text-xs font-semibold">Nenhum aviso por aqui</p>
              <p className="text-[9.5px] text-muted">
                Publique o primeiro comunicado para os moradores.
              </p>
            </Card>
          )}
        </MockPage>
      )}
    </MockApp>
  );
}

export interface ShowcaseScene {
  key: string;
  tab: string;
  title: string;
  text: string;
  Component: ComponentType<SceneProps>;
}

export const showcaseScenes: ShowcaseScene[] = [
  {
    key: 'encomendas',
    tab: 'Encomendas',
    title: 'Chegou encomenda? A portaria registra, o morador acompanha.',
    text: 'Recebimento, aviso no painel do morador e retirada confirmada, tudo no mesmo registro.',
    Component: PackagesScene,
  },
  {
    key: 'reservas',
    tab: 'Reservas',
    title: 'Reservar o salão leva um minuto.',
    text: 'Espaço, data e horário. Se o horário já estiver ocupado, o sistema avisa na hora.',
    Component: ReservationsScene,
  },
  {
    key: 'visitantes',
    tab: 'Visitantes',
    title: 'Quem entra e quem sai, registrado.',
    text: 'A portaria anota a entrada com a unidade visitada e fecha a visita quando a pessoa sai.',
    Component: VisitorsScene,
  },
  {
    key: 'avisos',
    tab: 'Avisos',
    title: 'Um comunicado, todos os moradores informados.',
    text: 'A administração publica e o aviso aparece no painel de cada morador.',
    Component: NoticesScene,
  },
];
