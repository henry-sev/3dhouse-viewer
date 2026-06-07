import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Filter,
  Heart,
  Home,
  Layers3,
  MapPin,
  Rotate3D,
  Search,
  Sofa,
  Sparkles,
} from 'lucide-react';
import { DemoNotice } from './components/DemoNotice';
import { FavoriteButton } from './components/FavoriteButton';
import { FloorPlan } from './components/FloorPlan';
import { communities, decorationStyles, regions } from './data';
import { useFavorites } from './hooks/useFavorites';
import type { Community, DecorationStyleId, HouseType, RoomId } from './types';

const HouseScene = lazy(() => import('./components/HouseScene').then((module) => ({ default: module.HouseScene })));

type Route =
  | { page: 'map' }
  | { page: 'community'; communityId: string }
  | { page: 'house'; communityId: string; houseId: string }
  | { page: 'tour'; communityId: string; houseId: string }
  | { page: 'favorites' };

const roomOptions: Array<{ id: RoomId; name: string }> = [
  { id: 'living', name: '客厅' },
  { id: 'master', name: '主卧' },
  { id: 'kitchen', name: '厨房' },
  { id: 'bath', name: '卫生间' },
];

function parseHash(): Route {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'community' && parts[1]) {
    return { page: 'community', communityId: parts[1] };
  }
  if (parts[0] === 'house' && parts[1] && parts[2]) {
    return { page: 'house', communityId: parts[1], houseId: parts[2] };
  }
  if (parts[0] === 'tour' && parts[1] && parts[2]) {
    return { page: 'tour', communityId: parts[1], houseId: parts[2] };
  }
  if (parts[0] === 'favorites') {
    return { page: 'favorites' };
  }
  return { page: 'map' };
}

function navigate(path: string) {
  window.location.hash = path;
}

function findHouse(communityId: string, houseId: string) {
  const community = communities.find((item) => item.id === communityId);
  const house = community?.houseTypes.find((item) => item.id === houseId);
  return { community, house };
}

function getHouseById(houseTypeId: string) {
  for (const community of communities) {
    const house = community.houseTypes.find((item) => item.id === houseTypeId);
    if (house) {
      return { community, house };
    }
  }
  return { community: undefined, house: undefined };
}

function Header({ route }: { route: Route }) {
  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={() => navigate('/')}>
        <Home size={22} />
        <span>3D在线看房</span>
      </button>
      <nav className="top-nav" aria-label="主导航">
        <button className={route.page === 'map' ? 'nav-active' : ''} type="button" onClick={() => navigate('/')}>
          <MapPin size={18} />
          <span>地图找房</span>
        </button>
        <button className={route.page === 'favorites' ? 'nav-active' : ''} type="button" onClick={() => navigate('/favorites')}>
          <Heart size={18} />
          <span>收藏</span>
        </button>
      </nav>
    </header>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function MapPage() {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('全部区域');
  const [selectedId, setSelectedId] = useState(communities[0]?.id ?? '');

  const filtered = useMemo(() => {
    return communities.filter((community) => {
      const matchRegion = region === '全部区域' || community.region === region;
      const matchQuery =
        community.name.includes(query.trim()) ||
        community.address.includes(query.trim()) ||
        community.region.includes(query.trim());
      return matchRegion && matchQuery;
    });
  }, [query, region]);

  const selectedCommunity = communities.find((item) => item.id === selectedId) ?? filtered[0] ?? communities[0];

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((item) => item.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  return (
    <main className="page-shell">
      <DemoNotice />
      <section className="map-layout" aria-label="地图找房">
        <aside className="search-panel">
          <div className="section-title">
            <div>
              <p>地图找房</p>
              <h1>先选小区，再看户型</h1>
            </div>
          </div>
          <label className="field">
            <Search size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索小区、地址或区域" />
          </label>
          <label className="field">
            <Filter size={18} />
            <select value={region} onChange={(event) => setRegion(event.target.value)}>
              {regions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <div className="community-list">
            {filtered.map((community) => (
              <button
                className={`community-list-item ${selectedCommunity.id === community.id ? 'selected' : ''}`}
                key={community.id}
                type="button"
                onClick={() => setSelectedId(community.id)}
              >
                <span>{community.name}</span>
                <strong>{community.price}</strong>
                <small>{community.region} · {community.houseTypeCount} 个户型</small>
              </button>
            ))}
          </div>
        </aside>

        <section className="map-board">
          <div className="fake-map">
            <div className="map-river" />
            <div className="map-park" />
            <div className="map-road road-a" />
            <div className="map-road road-b" />
            <div className="map-road road-c" />
            {filtered.map((community) => (
              <button
                className={`map-marker ${community.id === 'green-park' ? 'marker-orange' : ''} ${selectedCommunity.id === community.id ? 'marker-active' : ''}`}
                key={community.id}
                type="button"
                style={{ left: `${community.position.x}%`, top: `${community.position.y}%` }}
                onClick={() => setSelectedId(community.id)}
                title={community.name}
              >
                <MapPin size={20} />
                <span>{community.name}</span>
              </button>
            ))}
          </div>
          <article className="map-summary">
            <div>
              <p>{selectedCommunity.region}</p>
              <h2>{selectedCommunity.name}</h2>
              <span>{selectedCommunity.address}</span>
            </div>
            <div className="summary-stats">
              <Stat label="参考均价" value={selectedCommunity.price} />
              <Stat label="可看户型" value={`${selectedCommunity.houseTypeCount} 个`} />
            </div>
            <p>{selectedCommunity.summary}</p>
            <button className="button button-primary" type="button" onClick={() => navigate(`/community/${selectedCommunity.id}`)}>
              <Building2 size={18} />
              <span>进入小区详情</span>
            </button>
          </article>
        </section>
      </section>
    </main>
  );
}

function CommunityPage({
  community,
  isFavorite,
  toggleFavorite,
}: {
  community: Community;
  isFavorite: (houseTypeId: string) => boolean;
  toggleFavorite: (houseTypeId: string) => void;
}) {
  return (
    <main className="page-shell detail-page">
      <DemoNotice />
      <button className="button button-ghost" type="button" onClick={() => navigate('/')}>
        <ArrowLeft size={18} />
        <span>返回地图</span>
      </button>
      <section className="detail-heading">
        <div>
          <p>{community.region}</p>
          <h1>{community.name}</h1>
          <span>{community.address}</span>
        </div>
        <div className="summary-stats">
          <Stat label="参考均价" value={community.price} />
          <Stat label="户型数量" value={`${community.houseTypeCount} 个`} />
        </div>
      </section>
      <p className="lead-text">{community.summary}</p>

      <section className="content-section">
        <div className="section-title">
          <div>
            <p>楼盘列表</p>
            <h2>可选楼栋</h2>
          </div>
        </div>
        <div className="building-grid">
          {community.buildings.map((building) => (
            <article className="building-card" key={building.id}>
              <Building2 size={22} />
              <h3>{building.name}</h3>
              <p>{building.summary}</p>
              <span>{building.floors} 层 · {building.delivery}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section">
        <div className="section-title">
          <div>
            <p>户型列表</p>
            <h2>选择想看的户型</h2>
          </div>
        </div>
        <div className="house-grid">
          {community.houseTypes.map((house) => (
            <article className="house-card" key={house.id}>
              <FloorPlan title={house.name} theme={house.imageTheme} compact />
              <div className="house-card-body">
                <div>
                  <p>{house.rooms} · {house.orientation}</p>
                  <h3>{house.name}</h3>
                </div>
                <div className="house-meta">
                  <span>{house.area}㎡</span>
                  <span>{house.price}</span>
                </div>
                <div className="action-row">
                  <button className="button button-primary" type="button" onClick={() => navigate(`/house/${community.id}/${house.id}`)}>
                    <Layers3 size={18} />
                    <span>查看详情</span>
                  </button>
                  <FavoriteButton active={isFavorite(house.id)} onClick={() => toggleFavorite(house.id)} compact />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function HouseDetailPage({
  community,
  house,
  isFavorite,
  toggleFavorite,
}: {
  community: Community;
  house: HouseType;
  isFavorite: (houseTypeId: string) => boolean;
  toggleFavorite: (houseTypeId: string) => void;
}) {
  return (
    <main className="page-shell detail-page">
      <DemoNotice />
      <button className="button button-ghost" type="button" onClick={() => navigate(`/community/${community.id}`)}>
        <ArrowLeft size={18} />
        <span>返回小区详情</span>
      </button>
      <section className="house-detail-layout">
        <div className="plan-panel">
          <FloorPlan title={house.name} theme={house.imageTheme} />
        </div>
        <div className="house-detail-info">
          <p>{community.name}</p>
          <h1>{house.name}</h1>
          <div className="summary-stats">
            <Stat label="建筑面积" value={`${house.area}㎡`} />
            <Stat label="参考总价" value={house.price} />
            <Stat label="房间数量" value={house.rooms} />
            <Stat label="朝向" value={house.orientation} />
          </div>
          <section>
            <h2>户型亮点</h2>
            <div className="tag-row">
              {house.highlights.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </section>
          <p className="lead-text">该户型图和价格为示意数据，适合用于体验从户型详情进入 3D 看房的流程。</p>
          <div className="action-row action-row-large">
            <button className="button button-primary" type="button" onClick={() => navigate(`/tour/${community.id}/${house.id}`)}>
              <Rotate3D size={18} />
              <span>进入 3D 看房</span>
            </button>
            <FavoriteButton active={isFavorite(house.id)} onClick={() => toggleFavorite(house.id)} />
          </div>
        </div>
      </section>
    </main>
  );
}

function TourPage({
  community,
  house,
  isFavorite,
  toggleFavorite,
  updateFavoriteStyle,
}: {
  community: Community;
  house: HouseType;
  isFavorite: (houseTypeId: string) => boolean;
  toggleFavorite: (houseTypeId: string, styleId?: DecorationStyleId) => void;
  updateFavoriteStyle: (houseTypeId: string, styleId: DecorationStyleId) => void;
}) {
  const [room, setRoom] = useState<RoomId>('living');
  const [styleId, setStyleId] = useState<DecorationStyleId>('modern');
  const selectedStyle = decorationStyles.find((item) => item.id === styleId) ?? decorationStyles[0];

  const handleStyleChange = (nextStyle: DecorationStyleId) => {
    setStyleId(nextStyle);
    if (isFavorite(house.id)) {
      updateFavoriteStyle(house.id, nextStyle);
    }
  };

  return (
    <main className="tour-page">
      <section className="tour-stage">
        <Suspense fallback={<div className="scene-loading">正在加载 3D 空间</div>}>
          <HouseScene style={selectedStyle} room={room} />
        </Suspense>
        <div className="tour-topbar">
          <button className="button button-glass" type="button" onClick={() => navigate(`/house/${community.id}/${house.id}`)}>
            <ArrowLeft size={18} />
            <span>返回户型详情</span>
          </button>
          <div className="tour-title">
            <p>{community.name}</p>
            <h1>{house.name}</h1>
          </div>
          <FavoriteButton active={isFavorite(house.id)} onClick={() => toggleFavorite(house.id, styleId)} />
        </div>
        <aside className="tour-control-panel">
          <div className="control-group">
            <div className="control-title">
              <Sofa size={18} />
              <span>房间切换</span>
            </div>
            <div className="segmented">
              {roomOptions.map((item) => (
                <button className={room === item.id ? 'active' : ''} key={item.id} type="button" onClick={() => setRoom(item.id)}>
                  {item.name}
                </button>
              ))}
            </div>
            <p>{house.roomSummary[room]}</p>
          </div>
          <div className="control-group">
            <div className="control-title">
              <Sparkles size={18} />
              <span>装修风格</span>
            </div>
            <div className="style-switcher">
              {decorationStyles.map((item) => (
                <button
                  className={styleId === item.id ? 'active' : ''}
                  key={item.id}
                  type="button"
                  onClick={() => handleStyleChange(item.id)}
                >
                  <span className="swatches" aria-hidden="true">
                    <i style={{ background: item.palette.wall }} />
                    <i style={{ background: item.palette.sofa }} />
                    <i style={{ background: item.palette.accent }} />
                  </span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
            <p>{selectedStyle.summary} 效果仅供参考。</p>
          </div>
          <div className="tour-meta">
            <span>{house.area}㎡</span>
            <span>{house.rooms}</span>
            <span>{house.price}</span>
          </div>
        </aside>
      </section>
    </main>
  );
}

function FavoritesPage({
  favorites,
  removeFavorite,
}: {
  favorites: Array<{ houseTypeId: string; styleId: DecorationStyleId }>;
  removeFavorite: (houseTypeId: string) => void;
}) {
  const favoriteHouses = favorites
    .map((favorite) => {
      const found = getHouseById(favorite.houseTypeId);
      return found.house && found.community ? { ...found, styleId: favorite.styleId } : undefined;
    })
    .filter((item): item is { community: Community; house: HouseType; styleId: DecorationStyleId } => Boolean(item));

  return (
    <main className="page-shell detail-page">
      <DemoNotice />
      <section className="detail-heading">
        <div>
          <p>收藏列表</p>
          <h1>已收藏户型</h1>
          <span>刷新页面后，收藏仍会保存在当前浏览器里。</span>
        </div>
        <button className="button button-primary" type="button" onClick={() => navigate('/')}>
          <MapPin size={18} />
          <span>继续找房</span>
        </button>
      </section>

      {favoriteHouses.length === 0 ? (
        <section className="empty-state">
          <Heart size={34} />
          <h2>还没有收藏户型</h2>
          <p>可以先从地图选择小区，再收藏喜欢的户型。</p>
          <button className="button button-primary" type="button" onClick={() => navigate('/')}>
            <MapPin size={18} />
            <span>去地图找房</span>
          </button>
        </section>
      ) : (
        <div className="favorite-grid">
          {favoriteHouses.map(({ community, house, styleId }) => {
            const style = decorationStyles.find((item) => item.id === styleId) ?? decorationStyles[0];
            return (
              <article className="favorite-card" key={house.id}>
                <FloorPlan title={house.name} theme={house.imageTheme} compact />
                <div className="favorite-body">
                  <p>{community.name}</p>
                  <h2>{house.name}</h2>
                  <div className="house-meta">
                    <span>{house.area}㎡</span>
                    <span>{house.price}</span>
                    <span>{style.name}</span>
                  </div>
                  <div className="style-preview">
                    <span style={{ background: style.palette.wall }} />
                    <span style={{ background: style.palette.sofa }} />
                    <span style={{ background: style.palette.accent }} />
                  </div>
                  <div className="action-row">
                    <button className="button button-primary" type="button" onClick={() => navigate(`/house/${community.id}/${house.id}`)}>
                      <Layers3 size={18} />
                      <span>看详情</span>
                    </button>
                    <button className="button button-muted" type="button" onClick={() => navigate(`/tour/${community.id}/${house.id}`)}>
                      <Rotate3D size={18} />
                      <span>进 3D</span>
                    </button>
                    <button className="button button-danger" type="button" onClick={() => removeFavorite(house.id)}>
                      <Heart size={18} fill="currentColor" />
                      <span>取消</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

function NotFound() {
  return (
    <main className="page-shell">
      <section className="empty-state">
        <Home size={34} />
        <h1>没有找到这个页面</h1>
        <p>可能是示意数据不存在，返回地图重新选择。</p>
        <button className="button button-primary" type="button" onClick={() => navigate('/')}>
          <MapPin size={18} />
          <span>返回地图</span>
        </button>
      </section>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash());
  const favorites = useFavorites();

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '/';
    }
    const syncRoute = () => setRoute(parseHash());
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  let content;
  if (route.page === 'map') {
    content = <MapPage />;
  } else if (route.page === 'community') {
    const community = communities.find((item) => item.id === route.communityId);
    content = community ? (
      <CommunityPage community={community} isFavorite={favorites.isFavorite} toggleFavorite={favorites.toggleFavorite} />
    ) : (
      <NotFound />
    );
  } else if (route.page === 'house') {
    const { community, house } = findHouse(route.communityId, route.houseId);
    content = community && house ? (
      <HouseDetailPage community={community} house={house} isFavorite={favorites.isFavorite} toggleFavorite={favorites.toggleFavorite} />
    ) : (
      <NotFound />
    );
  } else if (route.page === 'tour') {
    const { community, house } = findHouse(route.communityId, route.houseId);
    content = community && house ? (
      <TourPage
        community={community}
        house={house}
        isFavorite={favorites.isFavorite}
        toggleFavorite={favorites.toggleFavorite}
        updateFavoriteStyle={favorites.updateFavoriteStyle}
      />
    ) : (
      <NotFound />
    );
  } else {
    content = <FavoritesPage favorites={favorites.favorites} removeFavorite={favorites.removeFavorite} />;
  }

  return (
    <div className="app">
      {route.page !== 'tour' && <Header route={route} />}
      {content}
    </div>
  );
}
